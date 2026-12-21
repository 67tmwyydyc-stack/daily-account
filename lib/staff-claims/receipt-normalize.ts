import { isFinancialTimestamp } from "../finance/timestamp";
import type {
  ClaimReceipt,
  ClaimReceiptMimeType,
} from "./receipt-types";

import {
  MAX_CLAIM_RECEIPT_BYTES,
  CLAIM_RECEIPT_MIME_TYPES,
} from "./receipt-validation";

export function normalizeClaimReceipt(
  value: unknown
): ClaimReceipt {
  if (
    !value ||
    typeof value !== "object" ||
    Array.isArray(value)
  ) {
    throw new Error("INVALID_RECEIPT");
  }

  const row = value as Record<string, unknown>;

  if (
    typeof row.id !== "string" ||
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(row.id)
  ) {
    throw new Error("INVALID_RECEIPT_ID");
  }

  if (
    typeof row.original_name !== "string" ||
    !row.original_name.trim() ||
    row.original_name.length > 255 ||
    /[\u0000-\u001f\u007f/\\]/.test(row.original_name)
  ) {
    throw new Error("INVALID_RECEIPT_NAME");
  }

  if (
    !CLAIM_RECEIPT_MIME_TYPES.some(
      type => type === row.mime_type
    )
  ) {
    throw new Error("INVALID_RECEIPT_MIME");
  }

  if (
    typeof row.size_bytes !== "number" &&
    (
      typeof row.size_bytes !== "string" ||
      !/^\d{1,8}$/.test(row.size_bytes)
    )
  ) {
    throw new Error("INVALID_RECEIPT_SIZE");
  }

  const size = Number(row.size_bytes);

  if (
    !Number.isSafeInteger(size) ||
    size <= 0 ||
    size > MAX_CLAIM_RECEIPT_BYTES
  ) {
    throw new Error("INVALID_RECEIPT_SIZE");
  }

  if (
    typeof row.created_at !== "string" ||
    !isFinancialTimestamp(row.created_at)
  ) {
    throw new Error("INVALID_RECEIPT_DATE");
  }

  return {
    id: row.id,
    originalName: row.original_name,
    mimeType: row.mime_type as ClaimReceiptMimeType,
    sizeBytes: size,
    createdAt: row.created_at,
  };
}
