import "server-only";

import { requireMobileBookAccess } from "./book-access";
import {
  requireId,
  requireKeys,
} from "./mutation-request";

export async function deleteMobileTransaction(
  request: Request,
  body: Record<string, unknown>
) {
  requireKeys(body, [
    "bookId",
    "transactionId",
  ]);

  const bookId = requireId(body.bookId);
  const transactionId = requireId(
    body.transactionId
  );

  const actor = await requireMobileBookAccess(
    request, bookId
  );

  let query = actor.supabase
    .from("account_transactions")
    .select("id,book_id,created_by,is_deleted")
    .eq("id", transactionId)
    .eq("book_id", bookId)
    .eq("is_deleted", false);

  if (actor.role === "staff") {
    query = query.eq(
      "created_by", actor.userId
    );
  }

  const { data, error } =
    await query.maybeSingle();

  if (error || !data || data.id !== transactionId || data.book_id !== bookId ||
      data.is_deleted !== false || (actor.role === "staff" && data.created_by !== actor.userId)) {
    throw new Error("BOOK_ACCESS_DENIED");
  }

  const result = await actor.supabase.rpc(
    "mobile_soft_delete_transaction",
    {
      p_book_id: bookId,
      p_transaction_id: transactionId,
    }
  );

  if (result.error || result.data !== true) {
    throw new Error("MUTATION_UNCONFIRMED");
  }

  return { bookId, transactionId };
}