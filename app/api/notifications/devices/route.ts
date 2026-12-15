import {
  NextRequest,
  NextResponse,
} from "next/server";

import { getPinActor } from "@/lib/account-books/pin-auth";

import {
  readPinRequest,
} from "@/lib/account-books/pin-request";

import {
  createAdminClient,
} from "@/lib/supabase/admin";

import {
  validatePushSubscription,
} from "@/lib/notifications/push-validation";

import {
  isPushRegistrationEnabled,
} from "@/lib/notifications/push-feature-server";

export const runtime = "nodejs";

function reply(
  body: Record<string, unknown>,
  status: number
) {
  return NextResponse.json(body, {
    status,
    headers: {
      "Cache-Control": "no-store",
    },
  });
}

export async function POST(request: NextRequest) {

  if (!isPushRegistrationEnabled()) {
    return reply(
      { error: "PUSH_DISABLED" },
      403
    );
  }

  const origin = process.env.APP_ORIGIN;

  if (
    !origin ||
    request.headers.get("origin") !== origin
  ) {
    return reply(
      { error: "INVALID_ORIGIN" },
      403
    );
  }

  try {
    const actor = await getPinActor();
    const body = await readPinRequest(request);

    if (
      typeof body.deviceName !== "string" ||
      body.deviceName.trim().length < 1 ||
      body.deviceName.trim().length > 100 ||
      typeof body.platform !== "string" ||
      ![
        "android",
        "ios",
        "windows",
        "macos",
        "other",
      ].includes(body.platform)
    ) {
      return reply(
        { error: "INVALID_DEVICE" },
        400
      );
    }

    const subscription =
      validatePushSubscription(body.subscription);

    const admin = createAdminClient();

    const limit = await admin.rpc(
      "consume_notification_registration_attempt",
      {
        p_user_id: actor.userId,
        p_session_id: actor.sessionId,
      }
    );

    if (limit.error) {
      return reply(
        { error: "REGISTRATION_UNAVAILABLE" },
        503
      );
    }

    if (limit.data !== true) {
      return reply(
        { error: "REGISTRATION_LIMIT_REACHED" },
        429
      );
    }

    const { data, error } = await admin.rpc(
      "register_notification_device",
      {
        p_user_id: actor.userId,
        p_session_id: actor.sessionId,
        p_device_name: body.deviceName.trim(),
        p_platform: body.platform,
        p_endpoint: subscription.endpoint,
        p_p256dh: subscription.p256dh,
        p_auth_secret: subscription.auth,
      }
    );

    if (error || typeof data !== "string") {
      return reply(
        { error: "DEVICE_REGISTRATION_FAILED" },
        409
      );
    }

    return reply(
      {
        deviceId: data,
        active: false,
      },
      200
    );

  } catch {
    return reply(
      { error: "REQUEST_REJECTED" },
      400
    );
  }
}
