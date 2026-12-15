export type ClaimReceiptMimeType =
  | "image/jpeg"
  | "image/png"
  | "image/webp"
  | "application/pdf";

export type ClaimReceiptStatus =
  | "pending"
  | "active"
  | "removed"
  | "failed";

export type ClaimReceipt = {
  id: string;
  originalName: string;
  mimeType: ClaimReceiptMimeType;
  sizeBytes: number;
  createdAt: string;
};

export const MAX_RECEIPTS_PER_CLAIM = 10;
