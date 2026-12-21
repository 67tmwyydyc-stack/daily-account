import "server-only";

const MAX_CLAIM_JSON_BYTES = 512 * 1024;

export async function readClaimJson(
  request: Request
): Promise<unknown> {
  const contentType =
    request.headers.get("content-type") ?? "";

  if (
    contentType.split(";")[0].trim().toLowerCase() !==
    "application/json"
  ) {
    throw new Error("INVALID_CONTENT_TYPE");
  }

  const declared = request.headers.get("content-length");

  if (
    declared !== null &&
    (
      !/^\d+$/.test(declared) ||
      Number(declared) > MAX_CLAIM_JSON_BYTES
    )
  ) {
    throw new Error("REQUEST_TOO_LARGE");
  }

  if (!request.body) {
    throw new Error("EMPTY_REQUEST");
  }

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;

  try {
    while (true) {
      const result = await reader.read();

      if (result.done) break;

      size += result.value.byteLength;

      if (size > MAX_CLAIM_JSON_BYTES) {
        await reader.cancel();
        throw new Error("REQUEST_TOO_LARGE");
      }

      chunks.push(result.value);
    }
  } finally {
    reader.releaseLock();
  }

  const bytes = new Uint8Array(size);
  let offset = 0;

  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }

  let text: string;
  try {
    text = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    throw new SyntaxError("INVALID_JSON");
  }
  return JSON.parse(text);
}
