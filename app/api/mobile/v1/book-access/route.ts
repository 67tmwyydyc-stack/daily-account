import {
  isMobileApiEnabled,
} from "@/lib/mobile-api/config";

import {
  requireMobileBookAccess,
} from "@/lib/mobile-api/book-access";

import {
  mobileResponse,
  mobileFailure,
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

  const url = new URL(request.url);
  const ids = url.searchParams.getAll("bookId");

  if (ids.length !== 1) {
    return mobileFailure("INVALID_BOOK", 400);
  }

  try {
    const actor = await requireMobileBookAccess(
      request,
      ids[0]
    );

    return mobileResponse({
      success: true,
      bookId: actor.bookId,
      role: actor.role,
      access: "unlocked",
    });
  } catch (error) {
    return mobileErrorResponse(error);
  }
}