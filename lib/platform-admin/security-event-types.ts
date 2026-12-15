export type SecuritySeverity =
  | "info"
  | "warning"
  | "high"
  | "critical";

export type SecurityEventStatus =
  | "open"
  | "investigating"
  | "resolved";

export type SecurityEventSource =
  | "authentication"
  | "database"
  | "storage"
  | "billing"
  | "application";

export interface PlatformSecurityEvent {
  id: string;
  eventCode: string;
  severity: SecuritySeverity;
  source: SecurityEventSource;
  status: SecurityEventStatus;
  occurrenceCount: number;
  createdAt: string;
  lastSeenAt: string;
  resolvedAt: string | null;
}
