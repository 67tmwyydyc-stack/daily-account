const UUID =
  "[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}";

const BOOK_ROUTE = new RegExp(
  "^/account-books/" +
  UUID +
  "(?:/(?:history|reports|scheduled-bills|financial-planning|monthly-budgets|fixed-expenses))?$",
  "i"
);

const PUBLIC_APP_ROUTES = new Set([
  "/dashboard",
  "/account-books",
  "/my-claims",
  "/company-claims",
]);

export function validateNativeAppPath(
  value: unknown
): string | null {
  if (
    typeof value !== "string" ||
    value.length > 256 ||
    !value.startsWith("/") ||
    value.startsWith("//") ||
    /[%\\?#\s]/.test(value)
  ) {
    return null;
  }

  if (
    PUBLIC_APP_ROUTES.has(value) ||
    BOOK_ROUTE.test(value)
  ) {
    return value;
  }

  return null;
}
