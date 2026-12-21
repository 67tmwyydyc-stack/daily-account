import { isFinancialTimestamp } from "../finance/timestamp";
﻿function object(value: unknown) {
  if (
    !value ||
    typeof value !== "object" ||
    Array.isArray(value)
  ) {
    throw new Error("INVALID_SECURITY_HEALTH");
  }

  return value as Record<string, unknown>;
}

function count(value: unknown): number {
  if (
    typeof value !== "number" ||
    !Number.isSafeInteger(value) ||
    value < 0
  ) {
    throw new Error("INVALID_SECURITY_HEALTH_COUNT");
  }

  return value;
}

export function normalizePlatformSecurityHealth(
  value: unknown
) {
  const row = object(value);
  const database = object(row.database);
  const storage = object(row.storage);

  if (
    typeof storage.storage_rls_enabled !== "boolean" ||
    typeof row.checked_at !== "string" ||
    !isFinancialTimestamp(row.checked_at)
  ) {
    throw new Error("INVALID_SECURITY_HEALTH");
  }

  const result = {
    checkedTables: count(database.checked_tables),
    missingTables: count(database.missing_tables),
    rlsViolations: count(database.rls_violations),
    anonGrantViolations:
      count(database.anon_grant_violations),
    authenticatedGrantViolations:
      count(database.authenticated_grant_violations),
    checkedBuckets: count(storage.checked_buckets),
    missingBuckets: count(storage.missing_buckets),
    publicBuckets: count(storage.public_buckets),
    storageRlsEnabled: storage.storage_rls_enabled,
    checkedAt: row.checked_at,
  };

  const issueCount =
    result.missingTables +
    result.rlsViolations +
    result.anonGrantViolations +
    result.authenticatedGrantViolations +
    result.missingBuckets +
    result.publicBuckets +
    (result.storageRlsEnabled ? 0 : 1);

  if (!Number.isSafeInteger(issueCount)) throw new Error("INVALID_SECURITY_HEALTH_COUNT");

  return {
    ...result,
    issueCount,
    passed:
      issueCount === 0 &&
      result.checkedTables > 0 &&
      result.checkedBuckets > 0,
  };
}

export type PlatformSecurityHealth =
  ReturnType<typeof normalizePlatformSecurityHealth>;
