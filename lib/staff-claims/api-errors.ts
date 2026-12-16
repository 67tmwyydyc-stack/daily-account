import "server-only";

import { claimApiError } from "./api-response";

const invalidInputs = new Set([
  "INVALID_REQUEST",
  "INVALID_PAYMENT_REVERSAL",
  "INVALID_PAYMENT_DETAILS",
  "INVALID_PAYMENT_METHOD",
  "INVALID_PAYMENT_DATE",
  "INVALID_PAYMENT_AMOUNT",
  "INVALID_UUID",
  "INVALID_TEXT",
  "INVALID_PAGINATION",
  "INVALID_CLAIM_TIMESTAMP",
  "INVALID_CLAIM_CONTENT",
  "INVALID_EXPENSE_DATE",
  "INVALID_CLAIM_AMOUNT",
  "INVALID_REVIEW_AMOUNT",
  "INVALID_REVIEW_REASON",
  "INVALID_CLAIM_ROLE",
  "INVALID_INVITATION_TOKEN",
  "UNEXPECTED_REQUEST_FIELD",
  "EMPTY_REQUEST",
]);

export function handleClaimApiError(
  error: unknown
) {
  const message =
    error instanceof Error ? error.message : "";

  if (invalidInputs.has(message)) {
    return claimApiError("INVALID_REQUEST", 400);
  }

  switch (message) {
    case "AUTH_REQUIRED":
      return claimApiError("AUTH_REQUIRED", 401);

    case "CLAIM_ORIGIN_DENIED":
      return claimApiError("ACCESS_DENIED", 403);

    case "CLAIM_FEATURE_DISABLED":
      return claimApiError("NOT_AVAILABLE", 404);

    case "CLAIM_ORIGIN_NOT_CONFIGURED":
      return claimApiError("NOT_AVAILABLE", 503);

    case "REQUEST_TOO_LARGE":
      return claimApiError("REQUEST_TOO_LARGE", 413);

    case "INVALID_CONTENT_TYPE":
      return claimApiError("INVALID_CONTENT_TYPE", 415);

    default:
      if (error instanceof SyntaxError) {
        return claimApiError("INVALID_JSON", 400);
      }

      return claimApiError("REQUEST_FAILED", 500);
  }
}
