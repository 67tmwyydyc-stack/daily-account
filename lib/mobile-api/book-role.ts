import "server-only";

import {
  requireActiveMobileActor,
} from "./session-guard";

import { isMobileUuid } from "./token";

export type MobileBookRole =
  | "owner"
  | "manager"
  | "staff";

export async function requireMobileBookRole(
  request: Request,
  bookId: string
) {
  if (!isMobileUuid(bookId)) {
    throw new Error("INVALID_BOOK");
  }

  const actor =
    await requireActiveMobileActor(request);

  const { data, error } = await actor.supabase.rpc(
    "get_book_role",
    { p_book_id: bookId }
  );

  if (error) {
    throw new Error("MOBILE_UNAVAILABLE");
  }

  if (
    data !== "owner" &&
    data !== "manager" &&
    data !== "staff"
  ) {
    throw new Error("BOOK_ACCESS_DENIED");
  }

  return {
    ...actor,
    bookId,
    role: data as MobileBookRole,
  };
}