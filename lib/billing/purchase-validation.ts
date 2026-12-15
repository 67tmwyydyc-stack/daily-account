export function validatePurchaseToken(
  value: unknown
): string {
  if (
    typeof value !== "string" ||
    value.length < 1 ||
    value.length > 65536 ||
    value !== value.trim() ||
    /[\u0000-\u001f\u007f]/.test(value)
  ) {
    throw new Error("INVALID_PURCHASE_TOKEN");
  }

  return value;
}

export function validateStoreProductId(
  value: unknown
): string {
  if (
    typeof value !== "string" ||
    !/^[a-zA-Z0-9._-]{1,150}$/.test(value)
  ) {
    throw new Error("INVALID_STORE_PRODUCT");
  }

  return value;
}
