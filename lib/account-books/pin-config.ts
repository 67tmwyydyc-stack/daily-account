export const BOOK_PIN_LENGTH = 4;

export const BOOK_PIN_USER_ATTEMPT_LIMIT = 5;

export const BOOK_PIN_GLOBAL_ATTEMPT_LIMIT = 20;

export const BOOK_PIN_LOCK_MINUTES = 15;

export const BOOK_PIN_SESSION_HOURS = 8;

export const BOOK_PIN_REQUEST_MAX_BYTES = 4096;

export type BookPinStatus =
  | "disabled"
  | "locked"
  | "unlocked"
  | "denied";

export type BookPinAction =
  | "setup"
  | "change"
  | "unlock"
  | "reset"
  | "lock";

export type BookPinError =
  | "INVALID_PIN"
  | "INCORRECT_PIN"
  | "PIN_RATE_LIMIT"
  | "PIN_VERSION_CHANGED"
  | "PIN_NOT_ENABLED"
  | "PIN_ALREADY_ENABLED"
  | "BOOK_ACCESS_DENIED"
  | "REAUTH_REQUIRED"
  | "UNAUTHORIZED"
  | "PIN_REQUEST_FAILED";

export function isBookPin(
  value: unknown
): value is string {
  return (
    typeof value === "string" &&
    /^[0-9]{4}$/.test(value)
  );
}

export function isBookPinStatus(
  value: unknown
): value is BookPinStatus {
  return (
    value === "disabled" ||
    value === "locked" ||
    value === "unlocked" ||
    value === "denied"
  );
}