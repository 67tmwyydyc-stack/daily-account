import { isMobileUuid } from "./token";

export function normalizeMobileBook(
  input: unknown,
  role: unknown
) {
  if (!input || typeof input !== "object") {
    throw new Error("MOBILE_UNAVAILABLE");
  }

  const row = input as Record<string, unknown>;

  if (
    !isMobileUuid(row.id) ||
    typeof row.name !== "string" ||
    !row.name.trim() ||
    Array.from(row.name).length > 100 ||
    (
      row.book_type !== "personal" &&
      row.book_type !== "family" &&
      row.book_type !== "restaurant" &&
      row.book_type !== "business"
    ) ||
    row.currency !== "MYR" ||
    row.is_archived !== false ||
    (
      role !== "owner" &&
      role !== "manager" &&
      role !== "staff"
    )
  ) {
    throw new Error("MOBILE_UNAVAILABLE");
  }

  return {
    id: row.id,
    name: row.name,
    bookType: row.book_type,
    currency: "MYR" as const,
    role,
  };
}