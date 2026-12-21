import { requireCompleteRecords } from "./complete-records";
import "server-only";

import { requireMobileFinanceAccess } from "./finance-access";
import { requireAccountingDate } from "./accounting-date";
import { mobileAmountCents } from "./money";
import { isMobileUuid } from "./token";

export async function readMobileFundTransfers(
  request: Request,
  bookId: string,
  date: string
) {
  requireAccountingDate(date);

  const actor = await requireMobileFinanceAccess(
    request,
    bookId
  );

  const { data, error, count } = await actor.supabase
    .from("fund_account_transfers")
    .select(
      "id,book_id,from_account_id,to_account_id,amount,transfer_date,notes", { count: "exact" }
    )
    .eq("book_id", bookId)
    .eq("transfer_date", date)
    .eq("is_deleted", false)
    .order("id", { ascending: true })
    .limit(1001);

  if (!error) requireCompleteRecords(data, count, 1000);

  if (error || !data || count === null || data.length !== count || data.length > 1000) {
    throw new Error("MOBILE_UNAVAILABLE");
  }

  const seen = new Set<string>();
  const items = data.map((row) => {
    if (
      !row || !isMobileUuid(row.id) || seen.has(row.id.toLowerCase()) ||
      !isMobileUuid(row.from_account_id) ||
      !isMobileUuid(row.to_account_id) ||
      row.from_account_id.toLowerCase() === row.to_account_id.toLowerCase() ||
      row.book_id !== bookId ||
      row.transfer_date !== date ||
      typeof row.notes !== "string"
    ) {
      throw new Error("MOBILE_UNAVAILABLE");
    }

    seen.add(row.id.toLowerCase());
    return {
      id: row.id,
      fromAccountId: row.from_account_id,
      toAccountId: row.to_account_id,
      amountCents: mobileAmountCents(row.amount),
      date,
      notes: row.notes,
    };
  });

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

  return { bookId, date, items };
}