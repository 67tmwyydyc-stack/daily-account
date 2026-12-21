import { isMobileUuid } from "./token";
import { parseAmountToCents } from "../transactions/config";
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
    "requestId",
    "fromAccountId",
    "toAccountId",
    "amountCents",
    "date",
    "notes",
  ]);

  const bookId = requireId(body.bookId);
  const requestId = requireId(body.requestId);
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

  const { data, error } = await actor.supabase.rpc(
    "create_fund_transfer_idempotent",
    {
      p_book_id: bookId,
      p_request_id: requestId,
      p_from_account_id: from,
      p_to_account_id: to,
      p_amount: cents / 100,
      p_transfer_date: date,
      p_notes: notes,
    }
  );

  if (
    error ||
    !data ||
    !isMobileUuid(data.id) ||
    data.book_id !== bookId ||
    data.from_account_id !== from ||
    data.to_account_id !== to ||
    data.transfer_date !== date ||
    (typeof data.amount !== "string" && typeof data.amount !== "number") ||
    parseAmountToCents(String(data.amount)) !== cents ||
    data.is_deleted !== false
  ) {
    throw new Error("MUTATION_UNCONFIRMED");
  }

  return {
    bookId,
    requestId,
    transferId: data.id,
    date,
  };
}