export function isBookPinManagementEnabled(): boolean {
  return process.env.BOOK_PIN_MANAGEMENT_ENABLED === "true";
}