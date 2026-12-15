import "server-only";

import {
  PLATFORM_ADMIN_FEATURES,
} from "./config";

import {
  requirePlatformAdmin,
} from "./auth";

import {
  hasPlatformAdminPermission,
} from "./permissions";

import {
  normalizeSecurityEventList,
} from "./security-event-normalize";

export async function readPlatformSecurityEvents(
  limit = 50,
  offset = 0
) {
  if (!PLATFORM_ADMIN_FEATURES.securityMonitoring) {
    throw new Error("ADMIN_SECURITY_DISABLED");
  }

  if (
    !Number.isSafeInteger(limit) ||
    limit < 1 ||
    limit > 100 ||
    !Number.isSafeInteger(offset) ||
    offset < 0 ||
    offset > 100000
  ) {
    throw new Error("INVALID_PAGINATION");
  }

  const { supabase, role } =
    await requirePlatformAdmin();

  if (
    !hasPlatformAdminPermission(
      role, "view_security"
    )
  ) {
    throw new Error("ADMIN_ACCESS_DENIED");
  }

  const { data, error } = await supabase.rpc(
    "get_platform_security_events",
    {
      p_limit: limit,
      p_offset: offset,
    }
  );

  if (error) {
    throw new Error("SECURITY_EVENT_LOAD_FAILED");
  }

  return normalizeSecurityEventList(data);
}
