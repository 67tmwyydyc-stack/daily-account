import "server-only";

import { requireMobileBookAccess } from "./book-access";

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

  const { data, error } =
    await actor.supabase.rpc(
      "can_manage_book_finances",
      { p_book_id: bookId }
    );

  if (error || data !== true) {
    throw new Error("BOOK_ACCESS_DENIED");
  }

  return actor;
}