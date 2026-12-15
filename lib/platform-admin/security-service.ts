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
  normalizePlatformSecuritySummary,
} from "./security-summary";

export async function readPlatformSecuritySummary() {
  if (!PLATFORM_ADMIN_FEATURES.securityMonitoring) {
    throw new Error("ADMIN_SECURITY_DISABLED");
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
    "get_platform_security_summary"
  );

  if (error) {
    throw new Error("SECURITY_SUMMARY_FAILED");
  }

  return normalizePlatformSecuritySummary(data);
}
