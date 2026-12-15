import "server-only";

export function normalizeClaimReceiptFinalization(
  value: unknown,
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
    row.status !== "active" ||
    typeof row.duplicate !== "boolean"
  ) {
    throw new Error("INVALID_RECEIPT_RESPONSE");
  }

  return {
    attachmentId,
    status: "active" as const,
    duplicate: row.duplicate,
  };
}
