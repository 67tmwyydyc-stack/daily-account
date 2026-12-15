import "server-only";

import { claimApiError } from "./api-response";

export function handleClaimApiError(
  error: unknown
) {
  const message =
    error instanceof Error ? error.message : "";

  switch (message) {
    case "AUTH_REQUIRED":
      return claimApiError("AUTH_REQUIRED", 401);

    case "REQUEST_TOO_LARGE":
      return claimApiError("REQUEST_TOO_LARGE", 413);

    case "INVALID_CONTENT_TYPE":
      return claimApiError("INVALID_CONTENT_TYPE", 415);

    case "INVALID_REQUEST":
    case "INVALID_UUID":
    case "INVALID_TEXT":
    case "INVALID_PAGINATION":
    case "UNEXPECTED_REQUEST_FIELD":
    case "EMPTY_REQUEST":
      return claimApiError("INVALID_REQUEST", 400);

    default:
      if (error instanceof SyntaxError) {
        return claimApiError("INVALID_JSON", 400);
      }

      return claimApiError("REQUEST_FAILED", 500);
  }
}
