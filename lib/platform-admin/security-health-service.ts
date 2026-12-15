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
  normalizePlatformSecurityHealth,
} from "./security-health";

export async function readPlatformSecurityHealth() {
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
    "get_platform_security_health"
  );

  if (error) {
    throw new Error("SECURITY_HEALTH_LOAD_FAILED");
  }

  return normalizePlatformSecurityHealth(data);
}
