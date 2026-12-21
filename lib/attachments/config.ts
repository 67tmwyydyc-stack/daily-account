export const ATTACHMENT_BUCKET =
  "transaction-attachments";

export const MAX_ATTACHMENT_SIZE =
  10 * 1024 * 1024;

export const ALLOWED_ATTACHMENT_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
] as const;

export type AttachmentMimeType =
  (typeof ALLOWED_ATTACHMENT_TYPES)[number];

export const ATTACHMENT_ACCEPT =
  ALLOWED_ATTACHMENT_TYPES.join(",");

export interface TransactionAttachment {
  id: string;
  transaction_id: string;
  uploaded_by: string;
  file_name: string;
  storage_path: string;
  mime_type: AttachmentMimeType;
  file_size: number;
  is_deleted: boolean;
  deleted_at: string | null;
  deleted_by: string | null;
  created_at: string;
}

export function isValidAttachmentMimeType(
  value: string
): value is AttachmentMimeType {
  return ALLOWED_ATTACHMENT_TYPES.includes(
    value as AttachmentMimeType
  );
}

export function isValidAttachmentSize(
  size: number
): boolean {
  return (
    Number.isSafeInteger(size) &&
    size > 0 &&
    size <= MAX_ATTACHMENT_SIZE
  );
}

export function isValidAttachmentName(
  name: string
): boolean {
  const trimmed = name.trim();

  return (
    trimmed !== "." && trimmed !== ".." &&
    Array.from(trimmed).length >= 1 &&
    Array.from(trimmed).length <= 255 &&
    !/[\u0000-\u001F\u007F/\\]/.test(trimmed)
  );
}

export function isImageAttachment(
  mimeType: string
): boolean {
  return (
    mimeType === "image/jpeg" ||
    mimeType === "image/png" ||
    mimeType === "image/webp"
  );
}

export function formatAttachmentSize(
  bytes: number
): string {
  if (!Number.isFinite(bytes) || bytes < 0) {
    return "—";
  }

  if (bytes < 1024) {
    return `${bytes} B`;
  }

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }

  return `${(
    bytes / (1024 * 1024)
  ).toFixed(2)} MB`;
}

export function validateAttachment(
  file: {
    name: string;
    type: string;
    size: number;
  }
):
  | "INVALID_NAME"
  | "INVALID_TYPE"
  | "INVALID_SIZE"
  | null {
  if (!isValidAttachmentName(file.name)) {
    return "INVALID_NAME";
  }

  if (!isValidAttachmentMimeType(file.type)) {
    return "INVALID_TYPE";
  }

  if (!isValidAttachmentSize(file.size)) {
    return "INVALID_SIZE";
  }

  return null;
}