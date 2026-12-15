import { notFound } from "next/navigation";

import {
  PLATFORM_ADMIN_FEATURES,
} from "@/lib/platform-admin/config";

import {
  requirePlatformAdmin,
} from "@/lib/platform-admin/auth";

import {
  hasPlatformAdminPermission,
} from "@/lib/platform-admin/permissions";

import {
  readPlatformSecuritySummary,
} from "@/lib/platform-admin/security-service";

import {
  readPlatformSecurityEvents,
} from "@/lib/platform-admin/security-event-service";

import {
  readPlatformSecurityHealth,
} from "@/lib/platform-admin/security-health-service";

import {
  readPlatformAnalytics,
} from "@/lib/platform-admin/analytics-service";

import {
  PLATFORM_ANALYTICS_POLICY,
} from "@/lib/platform-admin/analytics-policy";

import PlatformAdminDashboard from "@/components/platform-admin/platform-admin-dashboard";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Daily Account Administration",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function PlatformAdminPage() {
  if (!PLATFORM_ADMIN_FEATURES.dashboard) {
    notFound();
  }

  const admin = await requirePlatformAdmin()
    .catch(() => null);

  if (!admin) {
    notFound();
  }

  const securityAllowed =
    PLATFORM_ADMIN_FEATURES.securityMonitoring &&
    hasPlatformAdminPermission(
      admin.role,
      "view_security"
    );

  const analyticsAllowed =
    PLATFORM_ADMIN_FEATURES.aggregateAnalytics &&
    PLATFORM_ANALYTICS_POLICY.enabled &&
    hasPlatformAdminPermission(
      admin.role,
      "view_aggregates"
    );

  const security = securityAllowed
    ? await Promise.all([
        readPlatformSecuritySummary(),
        readPlatformSecurityEvents(50, 0),
        readPlatformSecurityHealth(),
      ]).then(([summary, events, health]) => ({
        summary,
        events,
        health,
      }))
    : null;

  const analytics = analyticsAllowed
    ? await readPlatformAnalytics()
    : null;

  return (
    <PlatformAdminDashboard
      security={security}
      analytics={analytics}
    />
  );
}
