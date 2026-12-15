import "server-only";

import { createClient } from "@/lib/supabase/server";

import {
  PLATFORM_ADMIN_FEATURES,
  type PlatformAdminRole,
} from "./config";

export async function requirePlatformAdmin() {
  if (!PLATFORM_ADMIN_FEATURES.dashboard) {
    throw new Error("ADMIN_DISABLED");
  }

  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    throw new Error("AUTH_REQUIRED");
  }

  const { data, error } = await supabase.rpc(
    "get_current_platform_admin_role"
  );

  if (
    error ||
    (
      data !== "platform_owner" &&
      data !== "security_admin" &&
      data !== "billing_admin" &&
      data !== "analytics_viewer"
    )
  ) {
    throw new Error("ADMIN_ACCESS_DENIED");
  }

  return {
    supabase,
    userId: user.id,
    role: data as PlatformAdminRole,
  };
}
