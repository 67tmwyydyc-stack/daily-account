import { notificationUuid } from "./device-validation";
﻿import "server-only";

import {
  createAdminClient,
} from "@/lib/supabase/admin";

import {
  isPushDeliveryEnabled,
} from "./push-feature-server";

import {
  processNotificationDelivery,
} from "./delivery-worker";

type DeliveryClaim = {
  delivery_id: string;
  delivery_claim_token: string;
};

export async function runNotificationDeliveryBatch() {
  if (!isPushDeliveryEnabled()) {
    return {
      disabled: true,
      claimed: 0,
      processed: 0,
      failed: 0,
    };
  }

  const admin = createAdminClient();

  const { data, error } = await admin.rpc(
    "prepare_notification_delivery_batch"
  );

  if (error || !Array.isArray(data)) {
    throw new Error("DELIVERY_BATCH_FAILED");
  }

  const claims = data as DeliveryClaim[];

  if (claims.length > 20) {
    throw new Error("INVALID_BATCH_SIZE");
  }

  const ids = new Set<string>();
  for (const claim of claims) {
    if (!notificationUuid(claim?.delivery_id) || !notificationUuid(claim.delivery_claim_token) ||
        ids.has(claim.delivery_id.toLowerCase())) throw new Error("INVALID_DELIVERY_CLAIM");
    ids.add(claim.delivery_id.toLowerCase());
  }

  let processed = 0;
  let failed = 0;

  for (let i = 0; i < claims.length; i += 5) {
    const group = claims.slice(i, i + 5);

    const results = await Promise.allSettled(
      group.map((claim) =>
        processNotificationDelivery(
          claim.delivery_id,
          claim.delivery_claim_token
        )
      )
    );

    for (const result of results) {
      if (result.status === "fulfilled") {
        processed++;
      } else {
        failed++;
      }
    }
  }

  return {
    disabled: false,
    claimed: claims.length,
    processed,
    failed,
  };
}
