const MAX_TOKEN_LENGTH = 8192;

export function readMobileBearer(
  authorization: string | null
): string | null {
  if (
    !authorization ||
    authorization.length > MAX_TOKEN_LENGTH
  ) {
    return null;
  }

  const match = /^Bearer ([A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+)$/.exec(
    authorization
  );

  return match?.[1] ?? null;
}

export function isMobileUuid(
  value: unknown
): value is string {
  return (
    typeof value === "string" &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value)
  );
}