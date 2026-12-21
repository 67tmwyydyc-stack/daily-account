import { notificationUuid } from "./device-validation";
﻿import "server-only";

import {
  createAdminClient,
} from "@/lib/supabase/admin";

import {
  sendReminderPush,
} from "./push-sender";

import {
  isPushDeliveryEnabled,
} from "./push-feature-server";

export async function processNotificationDelivery(
  deliveryId: string,
  claimToken: string
): Promise<void> {

  if (!isPushDeliveryEnabled()) {
    throw new Error("PUSH_DELIVERY_DISABLED");
  }

  if (
    !notificationUuid(deliveryId) ||
    !notificationUuid(claimToken)
  ) {
    throw new Error("INVALID_DELIVERY_CLAIM");
  }

  const admin = createAdminClient();

  const args = {
    p_delivery_id: deliveryId,
    p_claim_token: claimToken,
  };

  const { data, error } = await admin.rpc(
    "get_claimed_notification_target",
    args
  );

  if (error || !Array.isArray(data) || data.length > 1) {
    throw new Error("DELIVERY_TARGET_FAILED");
  }

  const target = data?.[0];

  let result:
    | "sent"
    | "retry"
    | "failed"
    | "cancelled" = "cancelled";

  if (target) {
    const language =
      target.language === "zh" ||
      target.language === "ms"
        ? target.language
        : "en";

    const sent = await sendReminderPush({
      endpoint: target.endpoint,
      p256dh: target.p256dh,
      auth: target.auth_secret,
      language,
    });

    if (sent === "expired") {
      const expired = await admin.rpc(
        "expire_notification_delivery_device",
        args
      );

      if (expired.error || expired.data !== true) {
        throw new Error("DEVICE_EXPIRATION_FAILED");
      }

      return;
    }

    result = sent;
  }

  const finished = await admin.rpc(
    "finish_notification_delivery",
    {
      ...args,
      p_result: result,
    }
  );

  if (finished.error || finished.data !== true) {
    throw new Error("DELIVERY_FINISH_FAILED");
  }
}
