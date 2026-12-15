import "server-only";

import webpush from "web-push";
import { validatePushSubscription } from "./push-validation";
import { isPushDeliveryEnabled } from "./push-feature-server";

type PushTarget = {
  endpoint: string;
  p256dh: string;
  auth: string;
  language: "zh" | "en" | "ms";
};

export type PushResult =
  | "sent"
  | "retry"
  | "expired"
  | "failed";

export async function sendReminderPush(
  target: PushTarget
): Promise<PushResult> {

  if (!isPushDeliveryEnabled()) {
    throw new Error("PUSH_DELIVERY_DISABLED");
  }

  const publicKey =
    process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;

  const privateKey =
    process.env.VAPID_PRIVATE_KEY;

  const subject =
    process.env.VAPID_SUBJECT;

  if (
    !publicKey ||
    !privateKey ||
    !subject ||
    !subject.startsWith("mailto:")
  ) {
    throw new Error("VAPID_NOT_CONFIGURED");
  }

  const subscription = validatePushSubscription({
    endpoint: target.endpoint,
    keys: {
      p256dh: target.p256dh,
      auth: target.auth,
    },
  });

  const payload = JSON.stringify({
    version: 1,
    type: "daily-account-reminder",
    language: target.language,
  });

  const request = webpush.generateRequestDetails(
    {
      endpoint: subscription.endpoint,
      keys: {
        p256dh: subscription.p256dh,
        auth: subscription.auth,
      },
    },
    payload,
    {
      TTL: 300,
      urgency: "normal",
      contentEncoding: "aes128gcm",
      vapidDetails: {
        subject,
        publicKey,
        privateKey,
      },
    }
  );

  if (
    request.endpoint !== subscription.endpoint ||
    request.method !== "POST"
  ) {
    throw new Error("INVALID_PUSH_REQUEST");
  }

  try {
    const response = await fetch(
      subscription.endpoint,
      {
        method: "POST",
        headers: new Headers(
          request.headers as Record<string, string>
        ),
        body: request.body
          ? Uint8Array.from(request.body)
          : undefined,
        redirect: "error",
        cache: "no-store",
        signal: AbortSignal.timeout(10000),
      }
    );

    if (response.body) {
      await response.body.cancel().catch(() => {});
    }

    if (response.ok) return "sent";

    if (
      response.status === 404 ||
      response.status === 410
    ) {
      return "expired";
    }

    if (
      response.status === 429 ||
      response.status >= 500
    ) {
      return "retry";
    }

    return "failed";

  } catch {
    return "retry";
  }
}
