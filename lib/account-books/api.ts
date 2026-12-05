import { createClient } from "@/lib/supabase/client";

import {
  BOOK_TYPES,
  BOOK_ICONS,
  BOOK_COLORS,
  isValidBookName,
  type AccountBook,
  type CreateAccountBookInput,
  type UpdateAccountBookInput,
} from "./config";

const BOOK_COLUMNS =
  "id,owner_id,name,book_type,icon,color,currency,is_favorite,is_archived,created_at,updated_at";

function validateBookInput(
  input: Partial<CreateAccountBookInput>
) {
  if (
    input.name !== undefined &&
    !isValidBookName(input.name)
  ) {
    throw new Error("INVALID_BOOK_NAME");
  }

  if (
    input.book_type !== undefined &&
    !BOOK_TYPES.includes(input.book_type)
  ) {
    throw new Error("INVALID_BOOK_TYPE");
  }

  if (
    input.icon !== undefined &&
    !BOOK_ICONS.includes(input.icon)
  ) {
    throw new Error("INVALID_BOOK_ICON");
  }

  if (
    input.color !== undefined &&
    !BOOK_COLORS.includes(input.color)
  ) {
    throw new Error("INVALID_BOOK_COLOR");
  }
}

export async function getAccountBooks(): Promise<AccountBook[]> {
  const supabase = createClient();

  const { data, error } = await supabase
    .from("account_books")
    .select(BOOK_COLUMNS)
    .order("is_favorite", { ascending: false })
    .order("name", { ascending: true })
    .order("id", { ascending: true });

  if (error) {
    throw new Error("BOOKS_LOAD_FAILED");
  }

  return (data ?? []) as AccountBook[];
}

export async function createAccountBook(
  input: CreateAccountBookInput
): Promise<AccountBook> {
  validateBookInput(input);

  const supabase = createClient();

  const { data, error } = await supabase
    .from("account_books")
    .insert({
      name: input.name.trim(),
      book_type: input.book_type,
      icon: input.icon,
      color: input.color,
    })
    .select(BOOK_COLUMNS)
    .single();

  if (error || !data) {
    throw new Error("BOOK_CREATE_FAILED");
  }

  return data as AccountBook;
}

export async function updateAccountBook(
  id: string,
  input: UpdateAccountBookInput
): Promise<AccountBook> {
  validateBookInput(input);

  const changes: UpdateAccountBookInput = {};

  if (input.name !== undefined) {
    changes.name = input.name.trim();
  }

  if (input.book_type !== undefined) {
    changes.book_type = input.book_type;
  }

  if (input.icon !== undefined) {
    changes.icon = input.icon;
  }

  if (input.color !== undefined) {
    changes.color = input.color;
  }

  if (input.is_favorite !== undefined) {
    changes.is_favorite = input.is_favorite;
  }

  if (input.is_archived !== undefined) {
    changes.is_archived = input.is_archived;
  }

  if (Object.keys(changes).length === 0) {
    throw new Error("NO_BOOK_CHANGES");
  }

  const supabase = createClient();

  const { data, error } = await supabase
    .from("account_books")
    .update(changes)
    .eq("id", id)
    .select(BOOK_COLUMNS)
    .single();

  if (error || !data) {
    throw new Error("BOOK_UPDATE_FAILED");
  }

  return data as AccountBook;
}

export async function setBookFavorite(
  id: string,
  favorite: boolean
): Promise<AccountBook> {
  return updateAccountBook(id, {
    is_favorite: favorite,
  });
}

export async function archiveAccountBook(
  id: string
): Promise<AccountBook> {
  return updateAccountBook(id, {
    is_archived: true,
  });
}

export async function restoreAccountBook(
  id: string
): Promise<AccountBook> {
  return updateAccountBook(id, {
    is_archived: false,
  });
}