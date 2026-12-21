import "server-only";

import { requireMobileFinanceAccess } from "./finance-access";
import { requireAccountingDate } from "./accounting-date";
import { isMobileUuid } from "./token";

export async function readFinanceRequest(
  request: Request,
  bookId: string,
  requestId: string,
  type: "transfer" | "settlement"
) {
  if (!isMobileUuid(bookId) || !isMobileUuid(requestId) ||
      (type !== "transfer" && type !== "settlement")) throw new Error("INVALID_REQUEST");
  const actor = await requireMobileFinanceAccess(
    request,
    bookId
  );

  const { data, error } = await actor.supabase.rpc(
    "mobile_get_finance_request",
    {
      p_book_id: bookId,
      p_request_id: requestId,
      p_action_type: type,
    }
  );

  if (
    error ||
    !data ||
    data.bookId !== bookId ||
    data.requestId !== requestId ||
    data.type !== type
  ) {
    throw new Error("MOBILE_UNAVAILABLE");
  }

  const latest = await requireMobileFinanceAccess(
    request,
    bookId
  );

  if (
    latest.sessionId !== actor.sessionId ||
    latest.userId !== actor.userId ||
    latest.role !== actor.role
  ) {
    throw new Error("BOOK_ACCESS_DENIED");
  }

  if (data.status === "unconfirmed") {
    return {
      bookId,
      requestId,
      type,
      status: "unconfirmed",
    };
  }

  if (
    data.status !== "committed" ||
    !isMobileUuid(data.resultId) ||
    typeof data.date !== "string"
  ) {
    throw new Error("MOBILE_UNAVAILABLE");
  }

  requireAccountingDate(data.date);

  return {
    bookId,
    requestId,
    type,
    status: "committed",
    resultId: data.resultId,
    date: data.date,
  };
}