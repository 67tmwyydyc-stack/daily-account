export const BOOK_TYPES = [
  "personal",
  "family",
  "restaurant",
  "business",
] as const;

export const BOOK_ICONS = [
  "wallet",
  "utensils",
  "house",
  "store",
  "building-2",
  "shopping-cart",
  "car",
  "coffee",
  "piggy-bank",
  "briefcase-business",
  "heart-pulse",
  "graduation-cap",
  "plane",
  "gift",
  "smartphone",
  "package",
] as const;

export const BOOK_COLORS = [
  "#174D3B",
  "#467BB0",
  "#BD8645",
  "#865EA6",
  "#B85E58",
  "#596575",
] as const;

export const BOOK_SORT_OPTIONS = [
  "name-asc",
  "name-desc",
  "created-desc",
  "created-asc",
] as const;

export const BOOK_VIEW_OPTIONS = [
  "grid",
  "list",
] as const;

export type BookType = (typeof BOOK_TYPES)[number];

export type BookIcon = (typeof BOOK_ICONS)[number];

export type BookColor = (typeof BOOK_COLORS)[number];

export type BookSort =
  (typeof BOOK_SORT_OPTIONS)[number];

export type BookView =
  (typeof BOOK_VIEW_OPTIONS)[number];

export interface AccountBook {
  id: string;
  owner_id: string;
  name: string;
  book_type: BookType;
  icon: BookIcon;
  color: BookColor;
  currency: "MYR";
  is_favorite: boolean;
  is_archived: boolean;
  created_at: string;
  updated_at: string;
}

export interface CreateAccountBookInput {
  name: string;
  book_type: BookType;
  icon: BookIcon;
  color: BookColor;
}

export type UpdateAccountBookInput =
  Partial<CreateAccountBookInput> & {
    is_favorite?: boolean;
    is_archived?: boolean;
  };

export const DEFAULT_BOOK = {
  book_type: "personal",
  icon: "wallet",
  color: "#174D3B",
  currency: "MYR",
} as const;

export const DEFAULT_BOOK_SORT: BookSort =
  "name-asc";

export const DEFAULT_BOOK_VIEW: BookView =
  "grid";

export const BOOK_NAME_MAX_LENGTH = 100;

export function isValidBookName(
  name: string
): boolean {
  const length = Array.from(name.trim()).length;

  return (
    length >= 1 &&
    length <= BOOK_NAME_MAX_LENGTH
  );
}