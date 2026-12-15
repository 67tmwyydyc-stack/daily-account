import "server-only";

import {
  requireClaimUuid,
} from "./api-validation";

import {
  validateAttachmentContent,
} from "@/lib/attachments/server-validation";

const MAX_BYTES = 5 * 1024 * 1024;

const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
]);

export async function prepareClaimReceiptUpload(
  form: FormData
) {
  const allowed = new Set([
    "companyId",
    "claimId",
    "attachmentId",
    "expectedUpdatedAt",
    "file",
  ]);

  for (const key of form.keys()) {
    if (!allowed.has(key)) {
      throw new Error("INVALID_REQUEST");
    }
  }

  for (const key of allowed) {
    if (form.getAll(key).length !== 1) {
      throw new Error("INVALID_REQUEST");
    }
  }

  const file = form.get("file");

  if (!(file instanceof File)) {
    throw new Error("INVALID_REQUEST");
  }

  const name = file.name.trim();

  if (
    Array.from(name).length < 1 ||
    Array.from(name).length > 200 ||
    /[\u0000-\u001F\u007F/\\]/.test(name)
  ) {
    throw new Error("INVALID_ATTACHMENT_NAME");
  }

  if (!ALLOWED_TYPES.has(file.type)) {
    throw new Error("INVALID_ATTACHMENT_TYPE");
  }

  if (
    !Number.isSafeInteger(file.size) ||
    file.size <= 0 ||
    file.size > MAX_BYTES
  ) {
    throw new Error("INVALID_ATTACHMENT_SIZE");
  }

  const timestamp = form.get("expectedUpdatedAt");

  if (
    typeof timestamp !== "string" ||
    !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,6})?(?:Z|[+-]\d{2}:\d{2})$/.test(timestamp) ||
    !Number.isFinite(Date.parse(timestamp))
  ) {
    throw new Error("INVALID_TIMESTAMP");
  }

  const companyId =
    requireClaimUuid(form.get("companyId"));

  const claimId =
    requireClaimUuid(form.get("claimId"));

  const attachmentId =
    requireClaimUuid(form.get("attachmentId"));

  const bytes = new Uint8Array(
    await file.arrayBuffer()
  );

  if (bytes.byteLength !== file.size) {
    throw new Error("INVALID_ATTACHMENT_SIZE");
  }

  const contentError =
    validateAttachmentContent(bytes, file.type);

  if (contentError) {
    throw new Error(contentError);
  }

  return {
    companyId,
    claimId,
    attachmentId,
    expectedUpdatedAt: timestamp,
    originalName: name,
    mimeType: file.type,
    sizeBytes: bytes.byteLength,
    bytes,
  };
}
