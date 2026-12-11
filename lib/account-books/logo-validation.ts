import {
  BUSINESS_LOGO_MAX_BYTES,
  validateBusinessLogo,
} from "./business-config";

export async function validateLogoContent(
  file: File
): Promise<Uint8Array> {
  const error = validateBusinessLogo(file);

  if (error) {
    throw new Error(error);
  }

  const bytes = new Uint8Array(
    await file.arrayBuffer()
  );

  if (
    bytes.length === 0 ||
    bytes.length > BUSINESS_LOGO_MAX_BYTES
  ) {
    throw new Error("INVALID_LOGO_SIZE");
  }

  const png =
    bytes.length >= 24 &&
    bytes[0] === 137 &&
    bytes[1] === 80 &&
    bytes[2] === 78 &&
    bytes[3] === 71 &&
    bytes[4] === 13 &&
    bytes[5] === 10 &&
    bytes[6] === 26 &&
    bytes[7] === 10;

  const jpeg =
    bytes.length >= 4 &&
    bytes[0] === 255 &&
    bytes[1] === 216 &&
    bytes[2] === 255 &&
    bytes[bytes.length - 2] === 255 &&
    bytes[bytes.length - 1] === 217;

  const webp =
    bytes.length >= 16 &&
    String.fromCharCode(...bytes.slice(0, 4)) === "RIFF" &&
    String.fromCharCode(...bytes.slice(8, 12)) === "WEBP";

  const valid =
    (file.type === "image/png" && png) ||
    (file.type === "image/jpeg" && jpeg) ||
    (file.type === "image/webp" && webp);

  if (!valid) {
    throw new Error("INVALID_LOGO_CONTENT");
  }

  return bytes;
}