import type { NextRequest } from "next/server";
import {
  BOOK_PIN_REQUEST_MAX_BYTES,
} from "./pin-config";

export function isTrustedPinOrigin(
  request: NextRequest
): boolean {
  const expected =
    process.env.APP_ORIGIN ||
    request.nextUrl.origin;

  return request.headers.get("origin") === expected;
}

export async function readPinRequest(
  request: NextRequest
): Promise<Record<string, unknown>> {
  const type = request.headers
    .get("content-type")
    ?.split(";")[0]
    .trim()
    .toLowerCase();

  if (type !== "application/json") {
    throw new Error("INVALID_CONTENT_TYPE");
  }

  const length = request.headers.get("content-length");

  if (length !== null) {
    const size = Number(length);

    if (
      !Number.isSafeInteger(size) ||
      size < 1 ||
      size > BOOK_PIN_REQUEST_MAX_BYTES
    ) {
      throw new Error("INVALID_REQUEST_SIZE");
    }
  }

  if (!request.body) {
    throw new Error("INVALID_REQUEST_BODY");
  }

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();

      if (done) break;

      total += value.byteLength;

      if (total > BOOK_PIN_REQUEST_MAX_BYTES) {
        await reader.cancel();
        throw new Error("INVALID_REQUEST_SIZE");
      }

      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }

  const parsed: unknown = JSON.parse(
    Buffer.concat(chunks).toString("utf8")
  );

  if (
    !parsed ||
    typeof parsed !== "object" ||
    Array.isArray(parsed)
  ) {
    throw new Error("INVALID_REQUEST_BODY");
  }

  return parsed as Record<string, unknown>;
}

export function isPinUuid(
  value: unknown
): value is string {
  return (
    typeof value === "string" &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value)
  );
}