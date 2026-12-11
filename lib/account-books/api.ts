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

  const { data: { user }, error: authError } =
    await supabase.auth.getUser();

  if (authError || !user) {
    throw new Error("AUTH_REQUIRED");
  }

  const { data, error } = await supabase
    .from("account_books")
    .select(BOOK_COLUMNS)
    .eq("owner_id", user.id)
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

export type SharedBookRole = "manager" | "staff";

export interface SharedBook {
  book_id: string;
  book_name: string;
  currency: string;
  member_role: SharedBookRole;
  joined_at: string;
}

export async function getSharedBooks(): Promise<SharedBook[]> {
  const supabase = createClient();

  const { data, error } = await supabase.rpc(
    "list_shared_books"
  );

  if (error || !Array.isArray(data)) {
    throw new Error("SHARED_BOOKS_LOAD_FAILED");
  }

  return data.filter(
    (book: SharedBook) =>
      book.member_role === "manager" ||
      book.member_role === "staff"
  ) as SharedBook[];
}

export async function joinSharedBook(
  code: string
): Promise<void> {
  const normalized = code.trim().toLowerCase();

  if (!/^[0-9a-f]{32}$/.test(normalized)) {
    throw new Error("INVALID_INVITATION");
  }

  const supabase = createClient();

  const { data, error } = await supabase.rpc(
    "accept_book_invitation",
    {
      p_invitation_code: normalized,
    }
  );

  if (error) {
    throw new Error("INVITATION_JOIN_FAILED");
  }

  const result = Array.isArray(data)
    ? data[0]
    : null;

  if (!result || typeof result.success !== "boolean") {
    throw new Error("INVALID_INVITATION_RESPONSE");
  }

  if (result.success !== true) {
    const allowedErrors = [
      "AUTH_REQUIRED",
      "INVALID_INVITATION",
      "BOOK_UNAVAILABLE",
      "ALREADY_BOOK_OWNER",
      "ALREADY_BOOK_MEMBER",
      "BOOK_INVITATIONS_DISABLED",
      "BOOK_MEMBER_LIMIT_REACHED",
      "BOOK_ACCESS_DENIED",
      "INVITATION_RATE_LIMIT",
    ];

    const knownError = allowedErrors.find(
      (item) => item === result.error_code
    );

    throw new Error(
      knownError ?? "INVITATION_JOIN_FAILED"
    );
  }

  if (
    typeof result.book_id !== "string" ||
    (
      result.member_role !== "manager" &&
      result.member_role !== "staff"
    )
  ) {
    throw new Error("INVALID_INVITATION_RESPONSE");
  }
}