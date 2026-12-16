import { isMobileApiEnabled } from "@/lib/mobile-api/config";
import { mobileResponse, mobileFailure } from "@/lib/mobile-api/response";
import { mobileErrorResponse } from "@/lib/mobile-api/errors";
import { readMobileTransactions } from "@/lib/mobile-api/transactions-read";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(request: Request) {
  if (!isMobileApiEnabled()) {
    return mobileFailure("NOT_AVAILABLE", 404);
  }

  const params = new URL(request.url).searchParams;

  const ids = params.getAll("bookId");
  const dates = params.getAll("date");

  if (ids.length !== 1 || dates.length !== 1) {
    return mobileFailure("INVALID_REQUEST", 400);
  }

  try {
    const result = await readMobileTransactions(
      request,
      ids[0],
      dates[0]
    );

    return mobileResponse({
      success: true,
      ...result,
    });
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === "INVALID_DATE"
    ) {
      return mobileFailure("INVALID_REQUEST", 400);
    }

    return mobileErrorResponse(error);
  }
}