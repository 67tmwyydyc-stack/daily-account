import "server-only";

import {
  validateClaimReceipt,
  MAX_CLAIM_RECEIPT_BYTES,
} from "./receipt-validation";

import {
  validateAttachmentContent,
} from "@/lib/attachments/server-validation";

export async function validateClaimReceiptOnServer(
  file: File
) {
  const metadata = validateClaimReceipt(file);

  const bytes = new Uint8Array(
    await file.arrayBuffer()
  );

  if (
    bytes.byteLength !== metadata.size ||
    bytes.byteLength > MAX_CLAIM_RECEIPT_BYTES
  ) {
    throw new Error("CLAIM_RECEIPT_SIZE_MISMATCH");
  }

  const error = validateAttachmentContent(
    bytes,
    metadata.mimeType
  );

  if (error) {
    throw new Error(error);
  }

  return {
    ...metadata,
    bytes,
  };
}
