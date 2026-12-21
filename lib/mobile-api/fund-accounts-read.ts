import { isValidFundAccountName, isValidFundAccountType, isValidFundAccountScope } from "../fund-accounts/config";
import { isValidTransactionDate } from "../transactions/config";
import { requireCompleteRecords } from "./complete-records";
import "server-only";

import { requireMobileFinanceAccess } from "./finance-access";
import { requireAccountingDate } from "./accounting-date";
import { isMobileUuid } from "./token";

export async function readMobileFundAccounts(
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
    .from("fund_accounts")
    .select(
      "id,book_id,name,account_type,account_scope,active_date,sort_order,is_archived", { count: "exact" }
    )
    .eq("book_id", bookId)
    .order("sort_order", { ascending: true })
    .order("id", { ascending: true })
    .limit(501);

  if (!error) requireCompleteRecords(data, count, 500);

  if (error || !data || count === null || data.length !== count || data.length > 500) {
    throw new Error("MOBILE_UNAVAILABLE");
  }

  const seen = new Set<string>();
  const items = data.map((row) => {
    if (
      !row || !isMobileUuid(row.id) || seen.has(row.id.toLowerCase()) ||
      row.book_id !== bookId ||
      typeof row.name !== "string" || !isValidFundAccountName(row.name) ||
      !isValidFundAccountType(row.account_type) ||
      !isValidFundAccountScope(row.account_scope) ||
      (row.account_scope === "permanent" ? row.active_date !== null :
        typeof row.active_date !== "string" || !isValidTransactionDate(row.active_date)) ||
      row.sort_order < 0 ||
      typeof row.is_archived !== "boolean" ||
      !Number.isSafeInteger(row.sort_order)
    ) {
      throw new Error("MOBILE_UNAVAILABLE");
    }

    seen.add(row.id.toLowerCase());
    return {
      id: row.id,
      name: row.name,
      accountType: row.account_type,
      accountScope: row.account_scope,
      activeDate: row.active_date,
      sortOrder: row.sort_order,
      archived: row.is_archived,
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