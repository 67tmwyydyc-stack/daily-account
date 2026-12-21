import { isMobileUuid } from "./token";
import "server-only";

import {
  requireActiveMobileActor,
} from "./session-guard";

import {
  normalizeMobileBook,
} from "./book-record";

export async function readMobileBooks(
  request: Request,
  offset: number,
  limit: number
) {
  if (!Number.isSafeInteger(offset) || offset < 0 || !Number.isSafeInteger(limit) ||
      limit < 1 || !Number.isSafeInteger(offset + limit)) throw new Error("INVALID_REQUEST");
  const actor =
    await requireActiveMobileActor(request);

  const { data, error } =
    await actor.supabase
      .from("account_books")
      .select(
        "id,name,book_type,currency,is_archived"
      )
      .eq("is_archived", false)
      .order("name", { ascending: true })
      .order("id", { ascending: true })
      .range(offset, offset + limit);

  if (error || !Array.isArray(data) || data.length > limit + 1) {
    throw new Error("MOBILE_UNAVAILABLE");
  }

  const hasMore = data.length > limit;
  const rows = data.slice(0, limit);

  const items = [];

  const ids = new Set<string>();
  for (const row of rows) {
    if (!row || !isMobileUuid(row.id) || ids.has(row.id.toLowerCase())) {
      throw new Error("MOBILE_UNAVAILABLE");
    }
    ids.add(row.id.toLowerCase());
    const roleResult =
      await actor.supabase.rpc(
        "get_book_role",
        { p_book_id: row.id }
      );

    if (roleResult.error) {
      throw new Error("MOBILE_UNAVAILABLE");
    }

    if (
      roleResult.data !== "owner" &&
      roleResult.data !== "manager" &&
      roleResult.data !== "staff"
    ) {
      continue;
    }

    items.push(
      normalizeMobileBook(
        row,
        roleResult.data
      )
    );
  }

  const active =
    await actor.supabase.rpc(
      "mobile_has_active_session"
    );

  if (active.error || active.data !== true) {
    throw new Error("MOBILE_UNAUTHORIZED");
  }

  return {
    items,
    offset,
    limit,
    hasMore,
  };
}