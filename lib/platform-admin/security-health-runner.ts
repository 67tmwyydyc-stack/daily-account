import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";

import {
  normalizePlatformSecurityHealth,
} from "./security-health";

export async function runPlatformSecurityHealthCheck() {
  const supabase = createAdminClient();

  const { data, error } = await supabase.rpc(
    "run_platform_security_health_check"
  );

  if (error) {
    throw new Error("SECURITY_HEALTH_CHECK_FAILED");
  }

  return normalizePlatformSecurityHealth(data);
}
