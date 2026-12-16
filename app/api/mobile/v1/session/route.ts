import {
  isMobileApiEnabled,
  MOBILE_API_VERSION,
} from "@/lib/mobile-api/config";

import {
  getMobileActor,
} from "@/lib/mobile-api/actor";

import {
  mobileFailure,
  mobileResponse,
} from "@/lib/mobile-api/response";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(request: Request) {
  if (!isMobileApiEnabled()) {
    return mobileFailure("NOT_AVAILABLE", 404);
  }

  try {
    const actor = await getMobileActor(request);

    return mobileResponse({
      success: true,
      version: MOBILE_API_VERSION,
      user: {
        id: actor.userId,
      },
    });
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === "MOBILE_UNAUTHORIZED"
    ) {
      return mobileFailure("UNAUTHORIZED", 401);
    }

    return mobileFailure("UNAVAILABLE", 503);
  }
}