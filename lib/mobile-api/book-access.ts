import "server-only";

import {
  requireMobileBookRole,
} from "./book-role";

export async function requireMobileBookAccess(
  request: Request,
  bookId: string
) {
  const actor = await requireMobileBookRole(
    request,
    bookId
  );

  const { data, error } = await actor.supabase.rpc(
    "passes_book_pin_gate",
    { p_book_id: bookId }
  );

  if (error) {
    throw new Error("MOBILE_UNAVAILABLE");
  }

  if (data !== true) {
    throw new Error("BOOK_LOCKED");
  }

  return actor;
}

export async function requireMobileFinanceAccess(
  request: Request,
  bookId: string
) {
  const actor = await requireMobileBookAccess(
    request,
    bookId
  );

  if (
    actor.role !== "owner" &&
    actor.role !== "manager"
  ) {
    throw new Error("BOOK_ACCESS_DENIED");
  }

  const { data, error } = await actor.supabase.rpc(
    "can_manage_book_finances",
    { p_book_id: bookId }
  );

  if (error) {
    throw new Error("MOBILE_UNAVAILABLE");
  }

  if (data !== true) {
    throw new Error("BOOK_ACCESS_DENIED");
  }

  return actor;
}