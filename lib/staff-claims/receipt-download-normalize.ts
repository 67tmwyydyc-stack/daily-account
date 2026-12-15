import "server-only";

import {
  assertClaimReceiptObjectPath,
} from "./receipt-object-guard";

const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
]);

export function normalizeClaimReceiptDownload(
  value: unknown,
  companyId: string,
  claimId: string,
  attachmentId: string
) {
  if (
    !value ||
    typeof value !== "object" ||
    Array.isArray(value)
  ) {
    throw new Error("INVALID_RECEIPT_RESPONSE");
  }

  const row = value as Record<string, unknown>;

  if (
    row.id !== attachmentId ||
    row.company_id !== companyId ||
    row.claim_id !== claimId
  ) {
    throw new Error("INVALID_RECEIPT_RESPONSE");
  }

  const objectPath =
    assertClaimReceiptObjectPath(
      companyId,
      claimId,
      attachmentId,
      row.object_path
    );

  if (
    typeof row.original_name !== "string" ||
    Array.from(row.original_name).length < 1 ||
    Array.from(row.original_name).length > 200 ||
    /[\u0000-\u001F\u007F/\\]/.test(
      row.original_name
    )
  ) {
    throw new Error("INVALID_ATTACHMENT_NAME");
  }

  if (
    typeof row.mime_type !== "string" ||
    !ALLOWED_TYPES.has(row.mime_type)
  ) {
    throw new Error("INVALID_ATTACHMENT_TYPE");
  }

  const sizeBytes =
    typeof row.size_bytes === "number"
      ? row.size_bytes
      : typeof row.size_bytes === "string" &&
        /^[0-9]{1,10}$/.test(row.size_bytes)
        ? Number(row.size_bytes)
        : NaN;

  if (
    !Number.isSafeInteger(sizeBytes) ||
    sizeBytes <= 0 ||
    sizeBytes > 5242880
  ) {
    throw new Error("INVALID_ATTACHMENT_SIZE");
  }

  return {
    attachmentId,
    companyId,
    claimId,
    objectPath,
    originalName: row.original_name,
    mimeType: row.mime_type,
    sizeBytes,
  };
}
