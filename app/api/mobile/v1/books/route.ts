import {
  isMobileApiEnabled,
} from "@/lib/mobile-api/config";

import {
  readMobileBooks,
} from "@/lib/mobile-api/books-read";

import {
  mobileFailure,
  mobileResponse,
} from "@/lib/mobile-api/response";

import {
  mobileErrorResponse,
} from "@/lib/mobile-api/errors";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(request: Request) {
  if (!isMobileApiEnabled()) {
    return mobileFailure("NOT_AVAILABLE", 404);
  }

  const params =
    new URL(request.url).searchParams;

  if (
    params.getAll("offset").length > 1 ||
    params.getAll("limit").length > 1
  ) {
    return mobileFailure("INVALID_REQUEST", 400);
  }

  const rawOffset = params.get("offset") ?? "0";
  const rawLimit = params.get("limit") ?? "20";

  if (
    !/^\d{1,5}$/.test(rawOffset) ||
    !/^\d{1,2}$/.test(rawLimit)
  ) {
    return mobileFailure("INVALID_REQUEST", 400);
  }

  const offset = Number(rawOffset);
  const limit = Number(rawLimit);

  if (
    offset > 10000 ||
    limit < 1 ||
    limit > 20
  ) {
    return mobileFailure("INVALID_REQUEST", 400);
  }

  try {
    const result = await readMobileBooks(
      request,
      offset,
      limit
    );

    return mobileResponse({
      success: true,
      ...result,
    });
  } catch (error) {
    return mobileErrorResponse(error);
  }
}