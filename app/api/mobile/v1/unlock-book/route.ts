import { isMobilePinEnabled } from "@/lib/mobile-api/pin-config";
import { requireActiveMobileActor } from "@/lib/mobile-api/session-guard";
import { readMutationBody } from "@/lib/mobile-api/mutation-request";
import { unlockMobileBook } from "@/lib/mobile-api/pin-unlock";
import { mobileResponse, mobileFailure } from "@/lib/mobile-api/response";
import { mobileErrorResponse } from "@/lib/mobile-api/errors";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function POST(request: Request) {
  if (!isMobilePinEnabled()) {
    return mobileFailure("NOT_AVAILABLE", 404);
  }

  try {
    await requireActiveMobileActor(request);

    const body = await readMutationBody(request);

    const result = await unlockMobileBook(
      request,
      body
    );

    return mobileResponse({
      success: true,
      ...result,
    });
  } catch (error) {
    const code = error instanceof Error
      ? error.message
      : "";

    switch (code) {
      case "INVALID_REQUEST":
      case "INVALID_PIN":
        return mobileFailure(code, 400);

      case "INCORRECT_PIN":
        return mobileFailure(code, 403);

      case "PIN_NOT_ENABLED":
        return mobileFailure(code, 409);

      case "PIN_RATE_LIMIT":
        return mobileFailure(code, 429);

      default:
        return mobileErrorResponse(error);
    }
  }
}