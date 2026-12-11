import { pinFailure } from "./pin-response";

const statuses: Record<string, number> = {
  INVALID_PIN: 400,
  INVALID_CONTENT_TYPE: 415,
  INVALID_REQUEST_SIZE: 413,
  INVALID_REQUEST_BODY: 400,
  INCORRECT_PIN: 403,
  PIN_RATE_LIMIT: 429,
  PIN_VERSION_CHANGED: 409,
  PIN_NOT_ENABLED: 409,
  PIN_ALREADY_ENABLED: 409,
  BOOK_ACCESS_DENIED: 403,
  REAUTH_REQUIRED: 403,
  REAUTH_FAILED: 403,
  UNAUTHORIZED: 401,
  PIN_REQUEST_FAILED: 500,
};

export function handlePinError(error: unknown) {
  if (error instanceof SyntaxError) {
    return pinFailure("INVALID_REQUEST_BODY", 400);
  }

  const code =
    error instanceof Error
      ? error.message
      : "PIN_REQUEST_FAILED";

  if (
    Object.prototype.hasOwnProperty.call(
      statuses,
      code
    )
  ) {
    return pinFailure(code, statuses[code]);
  }

  return pinFailure("PIN_REQUEST_FAILED", 500);
}