import "server-only";

import { requireMobileBookAccess } from "./book-access";
import { parseTransactionInput } from "./transaction-input";
import { isMobileUuid } from "./token";

export async function createMobileTransaction(
  request: Request,
  body: Record<string, unknown>
) {
  const input = parseTransactionInput(body);

  const actor = await requireMobileBookAccess(
    request,
    input.bookId
  );

  const { data, error } = await actor.supabase.rpc(
    "mobile_create_transaction",
    {
      p_book_id: input.bookId,
      p_request_id: input.requestId,
      p_fund_account_id: input.fundAccountId,
      p_transaction_type: input.type,
      p_amount: input.cents / 100,
      p_title: input.title,
      p_category: input.category,
      p_notes: input.notes,
      p_date: input.date,
    }
  );

  if (
    error ||
    typeof data !== "string" ||
    !isMobileUuid(data)
  ) {
    throw new Error("MUTATION_UNCONFIRMED");
  }

  return {
    bookId: input.bookId,
    requestId: input.requestId,
    transactionId: data,
    date: input.date,
  };
}