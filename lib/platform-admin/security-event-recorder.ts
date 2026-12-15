import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";

import {
  prepareSecurityEvent,
} from "./security-event-validation";

import type {
  SecurityEventCode,
} from "./security-event-catalog";

export async function recordPlatformSecurityEvent(
  code: SecurityEventCode,
  correlationId: string | null = null
): Promise<boolean> {
  try {
    const event = prepareSecurityEvent(
      code,
      correlationId
    );

    const supabase = createAdminClient();

    const { data, error } = await supabase.rpc(
      "record_platform_security_event",
      {
        p_event_code: event.event_code,
        p_correlation_id: event.correlation_id,
      }
    );

    if (error) {
      console.error(
        "[security] event recording failed"
      );

      return false;
    }

    return typeof data === "string";
  } catch {
    console.error(
      "[security] event recording unavailable"
    );

    return false;
  }
}
