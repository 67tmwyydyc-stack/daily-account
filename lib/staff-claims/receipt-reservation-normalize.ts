import "server-only";

import {
  assertClaimReceiptObjectPath,
} from "./receipt-object-guard";

export function normalizeClaimReceiptReservation(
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
    row.attachment_id !== attachmentId ||
    (
      row.status !== "pending" &&
      row.status !== "active"
    ) ||
    (
      row.duplicate !== undefined &&
      typeof row.duplicate !== "boolean"
    )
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

  return {
    attachmentId,
    objectPath,
    status: row.status,
    duplicate: row.duplicate === true,
  };
}
