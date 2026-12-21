import { isFinancialTimestamp } from "../finance/timestamp";
import {
  CLAIM_RECEIPT_POLICY,
  type ClaimReceiptMimeType,
} from "./receipt-policy";

import {
  requireClaimUuid,
} from "./api-validation";

export type ClaimReceiptItem = {
  id: string;
  originalName: string;
  mimeType: ClaimReceiptMimeType;
  sizeBytes: number;
  createdAt: string;
};

export function normalizeClaimReceiptList(
  value: unknown,
  companyId: string,
  claimId: string,
  limit: number,
  offset: number
): ClaimReceiptItem[] {
  if (
    !value ||
    typeof value !== "object" ||
    Array.isArray(value)
  ) {
    throw new Error("INVALID_RECEIPT_LIST");
  }

  const result = value as Record<string, unknown>;

  if (
    result.company_id !== companyId ||
    result.claim_id !== claimId ||
    result.limit !== limit ||
    result.offset !== offset ||
    !Array.isArray(result.items) ||
    result.items.length > limit
  ) {
    throw new Error("RECEIPT_SCOPE_MISMATCH");
  }

  return normalizeReceiptItems(result.items, "database");
}

export function normalizeReceiptItems(
  items: unknown[],
  source: "database" | "client"
): ClaimReceiptItem[] {
  const seen = new Set<string>();

  return items.map(item => {
    if (
      !item ||
      typeof item !== "object" ||
      Array.isArray(item)
    ) {
      throw new Error("INVALID_RECEIPT_RECORD");
    }

    const raw = item as Record<string, unknown>;
    const row = source === "database" ? raw : {
      id: raw.id,
      original_name: raw.originalName,
      mime_type: raw.mimeType,
      size_bytes: raw.sizeBytes,
      created_at: raw.createdAt,
    };
    const id = requireClaimUuid(row.id);

    if (seen.has(id)) {
      throw new Error("DUPLICATE_RECEIPT");
    }

    seen.add(id);

    const mimeType = row.mime_type;

    if (
      typeof row.original_name !== "string" ||
      !row.original_name.trim() ||
      /[\u0000-\u001F\u007F/\\]/.test(row.original_name) ||
      Array.from(row.original_name).length > 200 ||
      typeof mimeType !== "string" ||
      !CLAIM_RECEIPT_POLICY.allowedMimeTypes.some(
        allowed => allowed === mimeType
      ) ||
      typeof row.size_bytes !== "number" ||
      !Number.isSafeInteger(row.size_bytes) ||
      row.size_bytes < 1 ||
      row.size_bytes > CLAIM_RECEIPT_POLICY.maxFileBytes ||
      typeof row.created_at !== "string" ||
      !isFinancialTimestamp(row.created_at)
    ) {
      throw new Error("INVALID_RECEIPT_RECORD");
    }

    return {
      id,
      originalName: row.original_name,
      mimeType: mimeType as ClaimReceiptMimeType,
      sizeBytes: row.size_bytes,
      createdAt: row.created_at,
    };
  });
}
