import "server-only";

const MAX_REQUEST_BYTES =
  5 * 1024 * 1024 + 65536;

export async function readClaimReceiptForm(
  request: Request
): Promise<FormData> {
  const contentType =
    request.headers.get("content-type") ?? "";

  if (
    !contentType.toLowerCase().startsWith(
      "multipart/form-data;"
    )
  ) {
    throw new Error("INVALID_CONTENT_TYPE");
  }

  const length =
    request.headers.get("content-length");

  if (length !== null) {
    if (!/^\d+$/.test(length)) throw new Error("REQUEST_TOO_LARGE");
    const size = Number(length);

    if (
      !Number.isSafeInteger(size) ||
      size <= 0 ||
      size > MAX_REQUEST_BYTES
    ) {
      throw new Error("REQUEST_TOO_LARGE");
    }
  }

  if (!request.body) {
    throw new Error("INVALID_REQUEST");
  }

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let received = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();

      if (done) break;

      received += value.byteLength;

      if (received > MAX_REQUEST_BYTES) {
        await reader.cancel();
        throw new Error("REQUEST_TOO_LARGE");
      }

      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }

  const bytes = new Uint8Array(received);
  let offset = 0;

  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }

  try {
    return await new Response(bytes, {
      headers: {
        "Content-Type": contentType,
      },
    }).formData();
  } catch {
    throw new Error("INVALID_REQUEST");
  }
}
