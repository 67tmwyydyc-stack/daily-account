import {
  requireId,
  requireKeys,
  requireText,
} from "./mutation-request";

import { requireAccountingDate } from "./accounting-date";

import {
  isValidTransactionAmount,
  isValidTransactionTitle,
  isValidTransactionCategory,
  isValidTransactionNotes,
} from "@/lib/transactions/config";

export function parseTransactionInput(
  body: Record<string, unknown>
) {
  requireKeys(body, [
    "bookId",
    "requestId",
    "fundAccountId",
    "transactionType",
    "amountCents",
    "title",
    "category",
    "notes",
    "date",
  ]);

  const bookId = requireId(body.bookId);
  const requestId = requireId(body.requestId);

  const fundAccountId =
    body.fundAccountId === null
      ? null
      : requireId(body.fundAccountId);

  const type = body.transactionType;
  const cents = body.amountCents;

  const title = requireText(body.title, 150);
  const category = requireText(body.category, 80);
  const notes = requireText(body.notes, 1000);

  const date = requireAccountingDate(
    requireText(body.date, 10)
  );

  if (
    (type !== "income" && type !== "expense") ||
    typeof cents !== "number" ||
    !Number.isSafeInteger(cents) ||
    cents <= 0 ||
    cents > 99999999999 ||
    !isValidTransactionAmount(cents / 100) ||
    !isValidTransactionTitle(title) ||
    !isValidTransactionCategory(category) ||
    !isValidTransactionNotes(notes)
  ) {
    throw new Error("INVALID_REQUEST");
  }

  return {
    bookId,
    requestId,
    fundAccountId,
    type,
    cents,
    title,
    category,
    notes,
    date,
  };
}