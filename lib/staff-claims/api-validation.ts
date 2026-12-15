export function requireClaimObject(
  value: unknown,
  allowedKeys: readonly string[]
): Record<string, unknown> {
  if (
    !value ||
    typeof value !== "object" ||
    Array.isArray(value)
  ) {
    throw new Error("INVALID_REQUEST");
  }

  const record = value as Record<string, unknown>;

  for (const key of Object.keys(record)) {
    if (!allowedKeys.includes(key)) {
      throw new Error("UNEXPECTED_REQUEST_FIELD");
    }
  }

  return record;
}

export function requireClaimUuid(
  value: unknown
): string {
  if (
    typeof value !== "string" ||
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value)
  ) {
    throw new Error("INVALID_UUID");
  }

  return value.toLowerCase();
}

export function requireClaimText(
  value: unknown,
  max: number
): string {
  if (typeof value !== "string") {
    throw new Error("INVALID_TEXT");
  }

  const result = value.trim();

  if (
    result.length === 0 ||
    result.length > max ||
    result.includes("\u0000")
  ) {
    throw new Error("INVALID_TEXT");
  }

  return result;
}
