export interface PlatformSecuritySummary {
  open: number;
  investigating: number;
  critical: number;
  high: number;
  last24Hours: number;
}

export function normalizePlatformSecuritySummary(
  input: unknown
): PlatformSecuritySummary {
  if (
    !input ||
    typeof input !== "object" ||
    Array.isArray(input)
  ) {
    throw new Error("INVALID_SECURITY_SUMMARY");
  }

  const row = input as Record<string, unknown>;

  function count(key: string): number {
    const value = row[key];

    if (
      typeof value !== "number" ||
      !Number.isSafeInteger(value) ||
      value < 0
    ) {
      throw new Error("INVALID_SECURITY_COUNT");
    }

    return value;
  }

  const result = {
    open: count("open"),
    investigating: count("investigating"),
    critical: count("critical"),
    high: count("high"),
    last24Hours: count("last_24_hours"),
  };

  if (
    !Number.isSafeInteger(result.open + result.investigating) ||
    result.critical + result.high >
    result.open + result.investigating
  ) {
    throw new Error("INVALID_SECURITY_TOTAL");
  }

  return result;
}
