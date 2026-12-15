import "server-only";

import {
  PLATFORM_ADMIN_FEATURES,
} from "./config";

import {
  PLATFORM_ANALYTICS_POLICY,
} from "./analytics-policy";

import {
  requirePlatformAdmin,
} from "./auth";

import {
  hasPlatformAdminPermission,
} from "./permissions";

import {
  normalizeAnalyticsPublications,
} from "./analytics-normalize";

export async function readPlatformAnalytics() {
  if (
    !PLATFORM_ADMIN_FEATURES.aggregateAnalytics ||
    !PLATFORM_ANALYTICS_POLICY.enabled
  ) {
    throw new Error("ADMIN_ANALYTICS_DISABLED");
  }

  const { supabase, role } =
    await requirePlatformAdmin();

  if (
    !hasPlatformAdminPermission(
      role, "view_aggregates"
    )
  ) {
    throw new Error("ADMIN_ACCESS_DENIED");
  }

  const { data, error } = await supabase.rpc(
    "get_platform_analytics_publications"
  );

  if (error) {
    throw new Error("ANALYTICS_LOAD_FAILED");
  }

  return normalizeAnalyticsPublications(data);
}
