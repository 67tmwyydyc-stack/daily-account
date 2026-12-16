export function readClaimItems(
  value: unknown,
  maxItems = 1000
): Record<string, unknown>[] {
  if (
    !value ||
    typeof value !== "object" ||
    !("success" in value) ||
    value.success !== true ||
    !("items" in value) ||
    !Array.isArray(value.items) ||
    value.items.length > maxItems
  ) {
    throw new Error("INVALID_CLAIM_RESPONSE");
  }

  return value.items.map(item => {
    if (
      !item ||
      typeof item !== "object" ||
      Array.isArray(item)
    ) {
      throw new Error("INVALID_CLAIM_ITEM");
    }

    return item as Record<string, unknown>;
  });
}
