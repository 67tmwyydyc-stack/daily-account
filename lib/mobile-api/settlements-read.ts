import { isFinancialTimestamp } from "../finance/timestamp";
import "server-only";

import { requireMobileFinanceAccess } from "./finance-access";
import { requireAccountingDate } from "./accounting-date";
import { nonnegativeCents, signedCents } from "./settlement-money";
import { isMobileUuid } from "./token";

export async function readMobileSettlement(
  request: Request,
  bookId: string,
  date: string
) {
  requireAccountingDate(date);

  const actor = await requireMobileFinanceAccess(
    request,
    bookId
  );

  const { data, error } = await actor.supabase
    .from("daily_settlements")
    .select(
      "id,book_id,settlement_date,total_income,total_expense,net_income,transaction_count,status,settlement_version,settled_at,updated_at"
    )
    .eq("book_id", bookId)
    .eq("settlement_date", date)
    .maybeSingle();

  if (error) {
    throw new Error("MOBILE_UNAVAILABLE");
  }

  const latest = await requireMobileFinanceAccess(
    request,
    bookId
  );

  if (
    latest.userId !== actor.userId ||
    latest.sessionId !== actor.sessionId ||
    latest.role !== actor.role
  ) {
    throw new Error("BOOK_ACCESS_DENIED");
  }

  if (!data) {
    return {
      bookId,
      date,
      settlement: null,
    };
  }

  if (
    !isMobileUuid(data.id) ||
    !isFinancialTimestamp(data.updated_at) ||
    (data.settled_at !== null && !isFinancialTimestamp(data.settled_at)) ||
    data.book_id !== bookId ||
    data.settlement_date !== date ||
    (
      data.status !== "settled" &&
      data.status !== "reopened"
    ) ||
    !Number.isSafeInteger(data.transaction_count) ||
    data.transaction_count < 0 ||
    !Number.isSafeInteger(data.settlement_version) ||
    data.settlement_version < 1
  ) {
    throw new Error("MOBILE_UNAVAILABLE");
  }

  const incomeCents =
    nonnegativeCents(data.total_income);

  const expenseCents =
    nonnegativeCents(data.total_expense);

  const netCents = incomeCents - expenseCents;

  if (
    data.net_income !== null &&
    signedCents(data.net_income) !== netCents
  ) {
    throw new Error("MOBILE_UNAVAILABLE");
  }

  return {
    bookId,
    date,
    settlement: {
      id: data.id,
      status: data.status,
      incomeCents,
      expenseCents,
      netCents,
      transactionCount: data.transaction_count,
      version: data.settlement_version,
      settledAt: data.settled_at,
      updatedAt: data.updated_at,
    },
  };
}