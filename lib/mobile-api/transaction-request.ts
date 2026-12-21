import "server-only";

import { requireMobileBookAccess } from "./book-access";
import { isMobileUuid } from "./token";

export async function readMobileTransactionRequest(
  request: Request,
  bookId: string,
  requestId: string
) {
  if (!isMobileUuid(bookId) || !isMobileUuid(requestId)) {
    throw new Error("INVALID_REQUEST");
  }

  const actor = await requireMobileBookAccess(
    request,
    bookId
  );

  const { data, error } = await actor.supabase.rpc(
    "mobile_get_transaction_request",
    {
      p_book_id: bookId,
      p_request_id: requestId,
    }
  );

  if (error || !data || typeof data !== "object") {
    throw new Error("MOBILE_UNAVAILABLE");
  }

  if (
    data.bookId !== bookId ||
    data.requestId !== requestId
  ) {
    throw new Error("MOBILE_UNAVAILABLE");
  }

  const latest = await requireMobileBookAccess(request, bookId);
  if (latest.userId !== actor.userId || latest.sessionId !== actor.sessionId ||
      latest.role !== actor.role) throw new Error("BOOK_ACCESS_DENIED");

  if (data.status === "unconfirmed") {
    return {
      bookId,
      requestId,
      status: "unconfirmed",
    };
  }

  if (
    data.status !== "committed" ||
    !isMobileUuid(data.transactionId)
  ) {
    throw new Error("MOBILE_UNAVAILABLE");
  }

  return {
    bookId,
    requestId,
    status: "committed",
    transactionId: data.transactionId,
  };
}