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

  const { data, error } = await actor.supabase
    .from("fund_account_transfers")
    .select(
      "id,book_id,from_account_id,to_account_id,amount,transfer_date,notes"
    )
    .eq("book_id", bookId)
    .eq("transfer_date", date)
    .eq("is_deleted", false)
    .order("id", { ascending: true })
    .limit(1001);

  if (error || !data || data.length > 1000) {
    throw new Error("MOBILE_UNAVAILABLE");
  }

  const items = data.map((row) => {
    if (
      !isMobileUuid(row.id) ||
      !isMobileUuid(row.from_account_id) ||
      !isMobileUuid(row.to_account_id) ||
      row.from_account_id === row.to_account_id ||
      row.book_id !== bookId ||
      row.transfer_date !== date ||
      typeof row.notes !== "string"
    ) {
      throw new Error("MOBILE_UNAVAILABLE");
    }

    return {
      id: row.id,
      fromAccountId: row.from_account_id,
      toAccountId: row.to_account_id,
      amountCents: mobileAmountCents(row.amount),
      date,
      notes: row.notes,
    };
  });

  await requireMobileFinanceAccess(
    request,
    bookId
  );

  return { bookId, date, items };
}