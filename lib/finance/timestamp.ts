export function isFinancialTimestamp(
  value: unknown
): value is string {
  if (
    typeof value !== "string" ||
    value.length > 80 ||
    !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,6})?(?:Z|[+-]\d{2}:\d{2})$/.test(value) ||
    !Number.isFinite(Date.parse(value)) ||
    value.slice(11, 13) > "23" ||
    new Date(value.slice(0, 10) + "T00:00:00Z").toISOString().slice(0, 10) !== value.slice(0, 10)
  ) {
    return false;
  }

  return value.slice(0, 4) !== "0000";
}
