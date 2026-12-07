import "server-only";

import {
  isValidAttachmentMimeType,
  isValidAttachmentSize,
  type AttachmentMimeType,
} from "./config";

function matchesBytes(
  bytes: Uint8Array,
  signature: number[],
  offset = 0
): boolean {
  if (bytes.length < offset + signature.length) {
    return false;
  }

  return signature.every(
    (value, index) =>
      bytes[offset + index] === value
  );
}

export function detectAttachmentMimeType(
  bytes: Uint8Array
): AttachmentMimeType | null {
  // JPEG
  if (
    matchesBytes(bytes, [
      0xff, 0xd8, 0xff,
    ])
  ) {
    return "image/jpeg";
  }

  // PNG
  if (
    matchesBytes(bytes, [
      0x89, 0x50, 0x4e, 0x47,
      0x0d, 0x0a, 0x1a, 0x0a,
    ])
  ) {
    return "image/png";
  }

  // WEBP
  if (
    matchesBytes(bytes, [
      0x52, 0x49, 0x46, 0x46,
    ]) &&
    matchesBytes(
      bytes,
      [0x57, 0x45, 0x42, 0x50],
      8
    )
  ) {
    return "image/webp";
  }

  // PDF
  if (
    matchesBytes(bytes, [
      0x25, 0x50, 0x44, 0x46, 0x2d,
    ])
  ) {
    return "application/pdf";
  }

  return null;
}

export function validateAttachmentContent(
  bytes: Uint8Array,
  declaredMimeType: string
):
  | "INVALID_SIZE"
  | "INVALID_TYPE"
  | "INVALID_FILE_CONTENT"
  | "FILE_TYPE_MISMATCH"
  | null {
  if (!isValidAttachmentSize(bytes.byteLength)) {
    return "INVALID_SIZE";
  }

  if (!isValidAttachmentMimeType(declaredMimeType)) {
    return "INVALID_TYPE";
  }

  const detectedMimeType =
    detectAttachmentMimeType(bytes);

  if (!detectedMimeType) {
    return "INVALID_FILE_CONTENT";
  }

  if (detectedMimeType !== declaredMimeType) {
    return "FILE_TYPE_MISMATCH";
  }

  return null;
}