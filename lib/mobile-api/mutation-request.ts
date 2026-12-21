import "server-only";
import { isMobileUuid } from "./token";

export async function readMutationBody(
  request: Request
): Promise<Record<string, unknown>> {
  const type = request.headers.get("content-type");

  if (
    type?.split(";")[0].trim().toLowerCase() !==
    "application/json"
  ) {
    throw new Error("INVALID_REQUEST");
  }

  const length = request.headers.get("content-length");
  if (length !== null && (!/^\d+$/.test(length) || Number(length) > 16384)) {
    throw new Error("INVALID_REQUEST");
  }

  const reader = request.body?.getReader();

  if (!reader) {
    throw new Error("INVALID_REQUEST");
  }

  const chunks: Uint8Array[] = [];
  let size = 0;

  try {
    while (true) {
      const result = await reader.read();

      if (result.done) break;

      size += result.value.byteLength;

      if (size > 16384) {
        await reader.cancel();
        throw new Error("INVALID_REQUEST");
      }

      chunks.push(result.value);
    }
  } finally {
    reader.releaseLock();
  }

  try {
    const body = JSON.parse(
      new TextDecoder("utf-8", { fatal: true }).decode(Buffer.concat(chunks))
    );

    if (
      !body ||
      typeof body !== "object" ||
      Array.isArray(body)
    ) {
      throw new Error("INVALID_REQUEST");
    }

    return body;
  } catch {
    throw new Error("INVALID_REQUEST");
  }
}

export function requireId(value: unknown): string {
  if (
    typeof value !== "string" ||
    !isMobileUuid(value)
  ) {
    throw new Error("INVALID_REQUEST");
  }

  return value;
}

export function requireKeys(
  body: Record<string, unknown>,
  keys: string[]
) {
  if (
    Object.keys(body).length !== keys.length ||
    Object.keys(body).some(key => !keys.includes(key))
  ) {
    throw new Error("INVALID_REQUEST");
  }
}

export function requireText(
  value: unknown,
  maximum: number
): string {
  if (
    typeof value !== "string" ||
    value.includes("\0") || Array.from(value).length > maximum
  ) {
    throw new Error("INVALID_REQUEST");
  }

  return value.trim();
}