export const BUSINESS_LOGO_MAX_BYTES = 1024 * 1024;

export const BUSINESS_LOGO_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

export const BUSINESS_PIN_LENGTH = 4;

export function isValidBusinessPin(
  value: string
): boolean {
  return /^[0-9]{4}$/.test(value);
}

export function validateBusinessLogo(
  file: File
): string | null {
  if (
    !BUSINESS_LOGO_TYPES.some(
      (type) => type === file.type
    )
  ) {
    return "INVALID_LOGO_TYPE";
  }

  if (
    file.size <= 0 ||
    file.size > BUSINESS_LOGO_MAX_BYTES
  ) {
    return "INVALID_LOGO_SIZE";
  }

  return null;
}

export function isBusinessBook(
  bookType: string
): boolean {
  return (
    bookType === "restaurant" ||
    bookType === "business"
  );
}
