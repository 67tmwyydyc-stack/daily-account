import {
  requireClaimObject,
  requireClaimUuid,
  requireClaimText,
} from "./api-validation";

import {
  requireClaimTimestamp,
} from "./api-timestamp";

import {
  CLAIM_RECEIPT_POLICY,
} from "./receipt-policy";

export function prepareClaimReceiptReservation(
  value: unknown
) {
  const row = requireClaimObject(value, [
    "companyId",
    "claimId",
    "attachmentId",
    "originalName",
    "mimeType",
    "sizeBytes",
    "expectedUpdatedAt",
  ]);

  const name = requireClaimText(
    row.originalName, 200
  ).trim();

  if (
    name.length === 0 ||
    name === "." ||
    name === ".." ||
    /[/\\\u0000-\u001f\u007f]/.test(name)
  ) {
    throw new Error("INVALID_RECEIPT_NAME");
  }

  if (
    typeof row.mimeType !== "string" ||
    !CLAIM_RECEIPT_POLICY.allowedMimeTypes.some(
      mime => mime === row.mimeType
    )
  ) {
    throw new Error("INVALID_RECEIPT_TYPE");
  }

  if (
    typeof row.sizeBytes !== "number" ||
    !Number.isSafeInteger(row.sizeBytes) ||
    row.sizeBytes < 1 ||
    row.sizeBytes > CLAIM_RECEIPT_POLICY.maxFileBytes
  ) {
    throw new Error("INVALID_RECEIPT_SIZE");
  }

  return {
    p_company_id: requireClaimUuid(row.companyId),
    p_claim_id: requireClaimUuid(row.claimId),
    p_attachment_id: requireClaimUuid(row.attachmentId),
    p_original_name: name,
    p_mime_type: row.mimeType,
    p_size_bytes: row.sizeBytes,
    p_expected_updated_at:
      requireClaimTimestamp(row.expectedUpdatedAt),
  };
}

export function prepareClaimReceiptRemoval(
  value: unknown
) {
  const row = requireClaimObject(value, [
    "companyId",
    "claimId",
    "attachmentId",
    "expectedUpdatedAt",
  ]);

  return {
    p_company_id: requireClaimUuid(row.companyId),
    p_claim_id: requireClaimUuid(row.claimId),
    p_attachment_id: requireClaimUuid(row.attachmentId),
    p_expected_updated_at:
      requireClaimTimestamp(row.expectedUpdatedAt),
  };
}
