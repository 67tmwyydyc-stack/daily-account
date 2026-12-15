export const CLAIM_RECEIPT_POLICY = {
  bucket: "staff-claim-attachments",
  maxFileBytes: 5 * 1024 * 1024,
  maxFilesPerClaim: 10,
  provisionalCompanyBytes: 100 * 1024 * 1024,
  maxReservationsPerHour: 30,
  allowedMimeTypes: [
    "image/jpeg",
    "image/png",
    "image/webp",
    "application/pdf",
  ],
  uploadEnabled: false,
  downloadEnabled: false,
  cleanupEnabled: false,
} as const;

export type ClaimReceiptMimeType =
  typeof CLAIM_RECEIPT_POLICY.allowedMimeTypes[number];

export type ClaimReceiptStatus =
  | "pending"
  | "active"
  | "failed"
  | "removed";
