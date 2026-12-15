import {
  CLAIM_RECEIPT_POLICY,
} from "./receipt-policy";

export function validateClaimReceiptSelection(
  files: readonly File[],
  existingCount: number
) {
  if (
    !Number.isSafeInteger(existingCount) ||
    existingCount < 0
  ) {
    throw new Error("INVALID_RECEIPT_COUNT");
  }

  if (
    files.length + existingCount >
    CLAIM_RECEIPT_POLICY.maxFilesPerClaim
  ) {
    throw new Error("RECEIPT_COUNT_LIMIT");
  }

  const seen = new Set<string>();

  for (const file of files) {
    if (
      file.name.trim().length < 1 ||
      file.name.trim().length > 200 ||
      /[/\\\u0000-\u001f\u007f]/.test(file.name)
    ) {
      throw new Error("INVALID_RECEIPT_NAME");
    }

    if (
      file.size < 1 ||
      file.size > CLAIM_RECEIPT_POLICY.maxFileBytes
    ) {
      throw new Error("INVALID_RECEIPT_SIZE");
    }

    if (
      !CLAIM_RECEIPT_POLICY.allowedMimeTypes.some(
        mime => mime === file.type
      )
    ) {
      throw new Error("INVALID_RECEIPT_TYPE");
    }

    const fingerprint = JSON.stringify([
      file.name,
      file.size,
      file.lastModified,
      file.type,
    ]);

    if (seen.has(fingerprint)) {
      throw new Error("DUPLICATE_RECEIPT_SELECTION");
    }

    seen.add(fingerprint);
  }

  return [...files];
}
