import "server-only";

import { requireMobileFinanceAccess } from "./finance-access";
import { requireAccountingDate } from "./accounting-date";
import {
  requireId,
  requireKeys,
  requireText,
} from "./mutation-request";

export async function createMobileTransfer(
  request: Request,
  body: Record<string, unknown>
) {
  requireKeys(body, [
    "bookId",
    "fromAccountId",
    "toAccountId",
    "amountCents",
    "date",
    "notes",
  ]);

  const bookId = requireId(body.bookId);
  const from = requireId(body.fromAccountId);
  const to = requireId(body.toAccountId);

  const date = requireAccountingDate(
    requireText(body.date, 10)
  );

  const notes = requireText(body.notes, 1000);
  const cents = body.amountCents;

  if (
    from.toLowerCase() === to.toLowerCase() ||
    typeof cents !== "number" ||
    !Number.isSafeInteger(cents) ||
    cents <= 0 ||
    cents > 99999999999
  ) {
    throw new Error("INVALID_REQUEST");
  }

  const actor = await requireMobileFinanceAccess(
    request, bookId
  );

  const permission = await actor.supabase.rpc(
    "can_manage_fund_transfers",
    { p_book_id: bookId }
  );

  if (
    permission.error ||
    permission.data !== true
  ) {
    throw new Error("BOOK_ACCESS_DENIED");
  }

  const { error } = await actor.supabase.rpc(
    "create_fund_account_transfer",
    {
      p_book_id: bookId,
      p_from_account_id: from,
      p_to_account_id: to,
      p_amount: cents / 100,
      p_transfer_date: date,
      p_notes: notes,
    }
  );

  if (error) {
    throw new Error("MUTATION_UNCONFIRMED");
  }

  return { bookId, date };
}