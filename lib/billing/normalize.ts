import type {
  BillingSnapshot,
  BillingLimit,
} from "./types";

function object(
  value: unknown
): Record<string, unknown> {
  if (
    !value ||
    typeof value !== "object" ||
    Array.isArray(value)
  ) {
    throw new Error("INVALID_BILLING_RESPONSE");
  }

  return value as Record<string, unknown>;
}

function integer(value: unknown): number {
  if (
    typeof value !== "number" ||
    !Number.isSafeInteger(value) ||
    value < 0
  ) {
    throw new Error("INVALID_BILLING_NUMBER");
  }

  return value;
}

function limit(value: unknown): BillingLimit {
  return value === null
    ? null
    : integer(value);
}

function boolean(value: unknown): boolean {
  if (typeof value !== "boolean") {
    throw new Error("INVALID_BILLING_BOOLEAN");
  }

  return value;
}

export function normalizeBillingSnapshot(
  value: unknown
): BillingSnapshot {
  const row = object(value);
  const claims = object(row.claims);

  if (
    row.plan !== "free" &&
    row.plan !== "plus" &&
    row.plan !== "business"
  ) {
    throw new Error("INVALID_BILLING_PLAN");
  }

  if (row.currency !== "MYR") {
    throw new Error("INVALID_BILLING_CURRENCY");
  }

  const result: BillingSnapshot = {
    plan: row.plan,
    currency: "MYR",
    enforcementEnabled:
      boolean(row.enforcement_enabled),
    internal: boolean(row.internal),
    personalLimit: limit(row.personal_limit),
    familyLimit: limit(row.family_limit),
    commercialLimit: limit(row.commercial_limit),
    personalUsage: integer(row.personal_usage),
    familyUsage: integer(row.family_usage),
    commercialUsage: integer(row.commercial_usage),
    storageLimit: integer(row.storage_limit),
    claimCompanyLimit: limit(claims.company_limit),
    claimEmployeeLimit: limit(claims.employee_limit),
  };

  if (
    !result.internal &&
    [
      result.personalLimit,
      result.familyLimit,
      result.commercialLimit,
      result.claimCompanyLimit,
      result.claimEmployeeLimit,
    ].some(item => item === null)
  ) {
    throw new Error("INVALID_UNLIMITED_ENTITLEMENT");
  }

  return result;
}
