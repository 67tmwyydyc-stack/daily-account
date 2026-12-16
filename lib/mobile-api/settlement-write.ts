import "server-only";

import { requireMobileFinanceAccess } from "./finance-access";
import { requireAccountingDate } from "./accounting-date";
import { requireId, requireKeys, requireText } from "./mutation-request";
import { isMobileUuid } from "./token";

export async function settleMobileDay(
  request: Request,
  body: Record<string, unknown>
) {
  requireKeys(body, [
    "bookId",
    "requestId",
    "date",
  ]);

  const bookId = requireId(body.bookId);
  const requestId = requireId(body.requestId);

  const date = requireAccountingDate(
    requireText(body.date, 10)
  );

  const actor = await requireMobileFinanceAccess(
    request,
    bookId
  );

  const { data, error } = await actor.supabase.rpc(
    "mobile_settle_day",
    {
      p_book_id: bookId,
      p_request_id: requestId,
      p_date: date,
    }
  );

  if (
    error ||
    !data ||
    data.bookId !== bookId ||
    data.requestId !== requestId ||
    data.date !== date ||
    !isMobileUuid(data.settlementId) ||
    !Number.isSafeInteger(data.version) ||
    data.version < 1
  ) {
    throw new Error("MUTATION_UNCONFIRMED");
  }

  return {
    bookId,
    requestId,
    date,
    settlementId: data.settlementId,
    version: data.version,
  };
}