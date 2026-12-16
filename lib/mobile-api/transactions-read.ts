import { requireCompleteRecords } from "./complete-records";
import "server-only";

import { requireMobileBookAccess } from "./book-access";
import { requireAccountingDate } from "./accounting-date";
import { mobileAmountCents } from "./money";
import { isMobileUuid } from "./token";

export async function readMobileTransactions(
  request: Request,
  bookId: string,
  date: string
) {
  requireAccountingDate(date);

  const actor = await requireMobileBookAccess(
    request,
    bookId
  );

  let query = actor.supabase
    .from("account_transactions")
    .select(
      "id,book_id,created_by,transaction_type,title,category,amount,notes,transaction_date,fund_account_id", { count: "exact" }
    )
    .eq("book_id", bookId)
    .eq("transaction_date", date)
    .eq("is_deleted", false);

  if (actor.role === "staff") {
    query = query.eq("created_by", actor.userId);
  }

  const { data, error, count } = await query
    .order("id", { ascending: true })
    .limit(1001);

  if (!error) requireCompleteRecords(data, count, 1000);

  if (error || !data || count === null || data.length !== count || data.length > 1000) {
    throw new Error("MOBILE_UNAVAILABLE");
  }

  const items = data.map((row) => {
    if (
      !isMobileUuid(row.id) ||
      row.book_id !== bookId ||
      row.transaction_date !== date ||
      (
        row.transaction_type !== "income" &&
        row.transaction_type !== "expense"
      ) ||
      (
        actor.role === "staff" &&
        row.created_by !== actor.userId
      )
    ) {
      throw new Error("MOBILE_UNAVAILABLE");
    }

    return {
      id: row.id,
      bookId,
      transactionType: row.transaction_type,
      title: row.title ?? "",
      category: row.category ?? "",
      amountCents: mobileAmountCents(row.amount),
      notes: row.notes ?? "",
      transactionDate: date,
      fundAccountId: row.fund_account_id ?? null,
    };
  });

  await requireMobileBookAccess(request, bookId);

  return {
    bookId,
    date,
    scope: actor.role === "staff" ? "own" : "book",
    items,
  };
}