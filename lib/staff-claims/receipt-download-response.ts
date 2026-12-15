import "server-only";

export function createClaimReceiptDownload(
  bytes: Uint8Array,
  originalName: string
): Response {
  if (
    bytes.byteLength <= 0 ||
    bytes.byteLength > 5 * 1024 * 1024
  ) {
    throw new Error("INVALID_ATTACHMENT_SIZE");
  }

  const name = originalName.trim();

  if (
    Array.from(name).length < 1 ||
    Array.from(name).length > 200 ||
    /[\u0000-\u001F\u007F/\\]/.test(name)
  ) {
    throw new Error("INVALID_ATTACHMENT_NAME");
  }

  const encoded = encodeURIComponent(name)
    .replace(
      /['()*]/g,
      char =>
        "%" +
        char.charCodeAt(0)
          .toString(16)
          .toUpperCase()
    );

  const body = new Uint8Array(bytes);

  return new Response(body, {
    status: 200,
    headers: {
      "Content-Type": "application/octet-stream",
      "Content-Length": String(body.byteLength),
      "Content-Disposition":
        "attachment; filename=\"receipt\"; filename*=UTF-8''" +
        encoded,
      "Cache-Control":
        "private, no-store, max-age=0",
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "no-referrer",
      "Content-Security-Policy":
        "default-src 'none'; sandbox",
    },
  });
}
