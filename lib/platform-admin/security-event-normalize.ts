import { isFinancialTimestamp } from "../finance/timestamp";
﻿import type {
  PlatformSecurityEvent,
  SecuritySeverity,
  SecurityEventSource,
  SecurityEventStatus,
} from "./security-event-types";

function object(value: unknown) {
  if (
    !value ||
    typeof value !== "object" ||
    Array.isArray(value)
  ) {
    throw new Error("INVALID_SECURITY_EVENT");
  }

  return value as Record<string, unknown>;
}

function timestamp(value: unknown): string {
  if (
    typeof value !== "string" ||
    !isFinancialTimestamp(value)
  ) {
    throw new Error("INVALID_SECURITY_TIMESTAMP");
  }

  return value;
}

export function normalizeSecurityEvent(
  value: unknown
): PlatformSecurityEvent {
  const row = object(value);

  if (
    typeof row.id !== "string" ||
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(row.id) ||
    typeof row.event_code !== "string" ||
    !/^[a-z0-9_]{1,100}$/.test(row.event_code) ||
    typeof row.occurrence_count !== "number" ||
    !Number.isSafeInteger(row.occurrence_count) ||
    row.occurrence_count < 1
  ) {
    throw new Error("INVALID_SECURITY_EVENT");
  }

  if (
    typeof row.severity !== "string" || !["info","warning","high","critical"]
      .includes(row.severity) ||
    typeof row.source !== "string" || !["authentication","database","storage","billing","application"]
      .includes(row.source) ||
    typeof row.status !== "string" || !["open","investigating","resolved"]
      .includes(row.status)
  ) {
    throw new Error("INVALID_SECURITY_EVENT_ENUM");
  }

  const createdAt = timestamp(row.created_at);
  const lastSeenAt = timestamp(row.last_seen_at);

  const resolvedAt = row.resolved_at === null
    ? null
    : timestamp(row.resolved_at);

  if (
    (resolvedAt !== null && Date.parse(resolvedAt) < Date.parse(createdAt)) ||
    Date.parse(lastSeenAt) < Date.parse(createdAt) ||
    (row.status === "resolved") !== (resolvedAt !== null)
  ) {
    throw new Error("INVALID_SECURITY_EVENT_STATE");
  }

  return {
    id: row.id,
    eventCode: row.event_code,
    severity: row.severity as SecuritySeverity,
    source: row.source as SecurityEventSource,
    status: row.status as SecurityEventStatus,
    occurrenceCount: row.occurrence_count,
    createdAt,
    lastSeenAt,
    resolvedAt,
  };
}

export function normalizeSecurityEventList(
  value: unknown
) {
  const row = object(value);

  if (
    !Array.isArray(row.items) ||
    row.items.length > 100
  ) {
    throw new Error("INVALID_SECURITY_EVENT_LIST");
  }

  const items = row.items.map(normalizeSecurityEvent);

  if (
    new Set(items.map(item => item.id.toLowerCase())).size !==
    items.length
  ) {
    throw new Error("DUPLICATE_SECURITY_EVENT");
  }

  return items;
}
