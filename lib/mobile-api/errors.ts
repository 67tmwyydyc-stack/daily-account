import { mobileFailure } from "./response";

export function mobileErrorResponse(
  error: unknown
) {
  const code =
    error instanceof Error
      ? error.message
      : "";

  switch (code) {
    case "MOBILE_UNAUTHORIZED":
      return mobileFailure("UNAUTHORIZED", 401);

    case "INVALID_BOOK":
      return mobileFailure("INVALID_BOOK", 400);

    case "BOOK_ACCESS_DENIED":
      return mobileFailure("ACCESS_DENIED", 403);

    case "BOOK_LOCKED":
      return mobileFailure("BOOK_LOCKED", 423);

    default:
      return mobileFailure("UNAVAILABLE", 503);
  }
}