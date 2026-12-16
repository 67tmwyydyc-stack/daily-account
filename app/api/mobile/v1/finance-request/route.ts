import { isMobileApiEnabled } from "@/lib/mobile-api/config";
import { mobileResponse, mobileFailure } from "@/lib/mobile-api/response";
import { mobileErrorResponse } from "@/lib/mobile-api/errors";
import { readFinanceRequest } from "@/lib/mobile-api/finance-request";
import { isMobileUuid } from "@/lib/mobile-api/token";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(request: Request) {
  if (!isMobileApiEnabled()) {
    return mobileFailure("NOT_AVAILABLE", 404);
  }

  const params = new URL(request.url).searchParams;

  const bookId = params.get("bookId");
  const requestId = params.get("requestId");
  const type = params.get("type");

  if (
    Array.from(params.keys()).length !== 3 ||
    !bookId ||
    !requestId ||
    !isMobileUuid(bookId) ||
    !isMobileUuid(requestId) ||
    (type !== "transfer" && type !== "settlement")
  ) {
    return mobileFailure("INVALID_REQUEST", 400);
  }

  try {
    const result = await readFinanceRequest(
      request,
      bookId,
      requestId,
      type
    );

    return mobileResponse({
      success: true,
      ...result,
    });
  } catch (error) {
    return mobileErrorResponse(error);
  }
}