export function requireClaimTimestamp(
  value: unknown
): string {
  if (
    typeof value !== "string" ||
    value.length > 80 ||
    !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,6})?(?:Z|[+-]\d{2}:\d{2})$/.test(value) ||
    !Number.isFinite(Date.parse(value))
  ) {
    throw new Error("INVALID_CLAIM_TIMESTAMP");
  }

  return value;
}
