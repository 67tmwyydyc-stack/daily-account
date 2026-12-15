import "server-only";
import { ECDH } from "node:crypto";

const ALLOWED_PUSH_HOSTS = new Set([
  "fcm.googleapis.com",
  "updates.push.services.mozilla.com",
  "web.push.apple.com",
]);

function isAllowedPushHost(hostname: string): boolean {
  return ALLOWED_PUSH_HOSTS.has(hostname);
}

function isValidKey(
  value: unknown,
  expectedLength: number
): value is string {
  if (
    typeof value !== "string" ||
    !/^[A-Za-z0-9_-]+$/.test(value)
  ) {
    return false;
  }

  const decoded = Buffer.from(value, "base64url");

  return (
    decoded.length === expectedLength &&
    decoded.toString("base64url") === value
  );
}

export function validatePushSubscription(
  input: unknown
) {
  if (!input || typeof input !== "object") {
    throw new Error("INVALID_SUBSCRIPTION");
  }

  const value = input as Record<string, unknown>;

  if (
    typeof value.endpoint !== "string" ||
    value.endpoint.length > 2048
  ) {
    throw new Error("INVALID_ENDPOINT");
  }

  const endpoint = new URL(value.endpoint);

  if (
    endpoint.protocol !== "https:" ||
    endpoint.username ||
    endpoint.password ||
    endpoint.port ||
    endpoint.hash ||
    !isAllowedPushHost(endpoint.hostname) ||
    endpoint.pathname === "/"
  ) {
    throw new Error("UNSUPPORTED_PUSH_ENDPOINT");
  }

  if (!value.keys || typeof value.keys !== "object") {
    throw new Error("INVALID_PUSH_KEYS");
  }

  const keys = value.keys as Record<string, unknown>;

  if (
    !isValidKey(keys.p256dh, 65) ||
    !isValidKey(keys.auth, 16)
  ) {
    throw new Error("INVALID_PUSH_KEYS");
  }

  const publicKey = Buffer.from(
    keys.p256dh,
    "base64url"
  );

  if (publicKey[0] !== 4) {
    throw new Error("INVALID_PUBLIC_KEY");
  }

  try {
    ECDH.convertKey(
      publicKey,
      "prime256v1",
      undefined,
      undefined,
      "uncompressed"
    );
  } catch {
    throw new Error("INVALID_PUBLIC_KEY");
  }

  return {
    endpoint: endpoint.href,
    p256dh: keys.p256dh,
    auth: keys.auth,
  };
}
