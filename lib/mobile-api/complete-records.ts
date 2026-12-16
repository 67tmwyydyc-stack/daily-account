export function requireCompleteRecords<T>(
  data: T[] | null,
  count: number | null,
  maximum: number
): T[] {
  if (
    !Array.isArray(data) ||
    typeof count !== "number" ||
    !Number.isSafeInteger(count) ||
    count < 0 ||
    count > maximum ||
    data.length !== count
  ) {
    throw new Error("MOBILE_UNAVAILABLE");
  }

  return data;
}