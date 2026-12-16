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

  if (error || !data) {
    throw new Error("MOBILE_UNAVAILABLE");
  }

  const hasMore = data.length > limit;
  const rows = data.slice(0, limit);

  const items = [];

  for (const row of rows) {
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