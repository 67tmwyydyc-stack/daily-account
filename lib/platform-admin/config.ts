export const PLATFORM_ADMIN_FEATURES = {
  dashboard: false,
  securityMonitoring: false,
  billingManagement: false,
  aggregateAnalytics: false,
  internalEntitlements: false,
} as const;

export type PlatformAdminRole =
  | "platform_owner"
  | "security_admin"
  | "billing_admin"
  | "analytics_viewer";
