import { isMobileApiEnabled } from "@/lib/mobile-api/config";
import {
  mobileResponse,
  mobileFailure,
} from "@/lib/mobile-api/response";

import {
  readMobileTransactionRequest,
} from "@/lib/mobile-api/transaction-request";

import { isMobileUuid } from "@/lib/mobile-api/token";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(request: Request) {
  if (!isMobileApiEnabled()) {
    return mobileFailure("DISABLED", 503);
  }

  const params = new URL(request.url).searchParams;

  const books = params.getAll("bookId");
  const requests = params.getAll("requestId");

  if (
    books.length !== 1 ||
    requests.length !== 1 ||
    Array.from(params.keys()).length !== 2 ||
    !isMobileUuid(books[0]) ||
    !isMobileUuid(requests[0])
  ) {
    return mobileFailure("INVALID_REQUEST", 400);
  }

  try {
    const result = await readMobileTransactionRequest(
      request,
      books[0],
      requests[0]
    );

    return mobileResponse({
      success: true,
      ...result,
    });
  } catch (error) {
    const code = error instanceof Error
      ? error.message
      : "";

    if (code === "MOBILE_UNAUTHORIZED") {
      return mobileFailure("UNAUTHORIZED", 401);
    }

    if (code === "BOOK_ACCESS_DENIED") {
      return mobileFailure("ACCESS_DENIED", 403);
    }

    if (code === "BOOK_LOCKED") {
      return mobileFailure("BOOK_LOCKED", 423);
    }

    return mobileFailure("UNAVAILABLE", 503);
  }
}