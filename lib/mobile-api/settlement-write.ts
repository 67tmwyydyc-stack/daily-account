import "server-only";

import { requireMobileFinanceAccess } from "./finance-access";
import { requireAccountingDate } from "./accounting-date";
import {
  requireId,
  requireKeys,
  requireText,
} from "./mutation-request";

export async function settleMobileDay(
  request: Request,
  body: Record<string, unknown>
) {
  requireKeys(body, ["bookId", "date"]);

  const bookId = requireId(body.bookId);

  const date = requireAccountingDate(
    requireText(body.date, 10)
  );

  const actor = await requireMobileFinanceAccess(
    request, bookId
  );

  const permission = await actor.supabase.rpc(
    "can_settle_book_day",
    { p_book_id: bookId }
  );

  if (
    permission.error ||
    permission.data !== true
  ) {
    throw new Error("BOOK_ACCESS_DENIED");
  }

  const { error } = await actor.supabase.rpc(
    "settle_account_day",
    {
      p_book_id: bookId,
      p_date: date,
    }
  );

  if (error) {
    throw new Error("MUTATION_UNCONFIRMED");
  }

  return { bookId, date };
}