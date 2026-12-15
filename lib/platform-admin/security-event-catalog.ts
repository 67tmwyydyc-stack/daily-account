export const SECURITY_EVENT_CATALOG = {
  authentication_failed: {
    severity: "warning",
    source: "authentication",
  },
  admin_access_denied: {
    severity: "warning",
    source: "authentication",
  },
  session_invalid: {
    severity: "warning",
    source: "authentication",
  },
  tenant_access_denied: {
    severity: "warning",
    source: "database",
  },
  unexpected_permission_grant: {
    severity: "critical",
    source: "database",
  },
  storage_access_denied: {
    severity: "warning",
    source: "storage",
  },
  storage_policy_invalid: {
    severity: "critical",
    source: "storage",
  },
  purchase_verification_failed: {
    severity: "warning",
    source: "billing",
  },
  purchase_identity_conflict: {
    severity: "high",
    source: "billing",
  },
  application_integrity_failed: {
    severity: "high",
    source: "application",
  },
} as const;

export type SecurityEventCode =
  keyof typeof SECURITY_EVENT_CATALOG;
