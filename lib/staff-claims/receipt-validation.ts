export const CLAIM_RECEIPT_BUCKET = "staff-claim-attachments";

export const MAX_CLAIM_RECEIPT_BYTES =
  5 * 1024 * 1024;

export const CLAIM_RECEIPT_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
] as const;

export function validateClaimReceipt(file: File) {
  if (
    !Number.isSafeInteger(file.size) ||
    file.size <= 0 ||
    file.size > MAX_CLAIM_RECEIPT_BYTES
  ) {
    throw new Error("INVALID_CLAIM_RECEIPT_SIZE");
  }

  if (
    !CLAIM_RECEIPT_MIME_TYPES.some(
      type => type === file.type
    )
  ) {
    throw new Error("INVALID_CLAIM_RECEIPT_TYPE");
  }

  const name = file.name.trim();

  if (
    !name ||
    name.length > 200 ||
    /[\u0000-\u001f\u007f/\\]/.test(name)
  ) {
    throw new Error("INVALID_CLAIM_RECEIPT_NAME");
  }

  return {
    name,
    mimeType: file.type,
    size: file.size,
  };
}
