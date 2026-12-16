import { createClient } from "@/lib/supabase/client";

import {
  TRANSACTION_TYPES,
  isValidTransactionAmount,
  isValidTransactionTitle,
  isValidTransactionCategory,
  isValidTransactionNotes,
  isValidTransactionDate,
  type AccountTransaction,
  type CreateTransactionInput,
  type UpdateTransactionInput,
} from "./config";

const TRANSACTION_COLUMNS =
  "id,book_id,fund_account_id,created_by,transaction_type,amount,title,category,notes,transaction_date,is_deleted,created_at,updated_at";

function validateId(id: string): void {
  if (
    typeof id !== "string" ||
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)
  ) {
    throw new Error("INVALID_ID");
  }
}

function validateTransactionInput(
  input: Partial<CreateTransactionInput>
): void {
  if (
    input.fund_account_id !== undefined &&
    input.fund_account_id !== null
  ) {
    validateId(input.fund_account_id);
  }

  if (
    input.transaction_type !== undefined &&
    !TRANSACTION_TYPES.includes(input.transaction_type)
  ) {
    throw new Error("INVALID_TRANSACTION_TYPE");
  }

  if (
    input.amount !== undefined &&
    !isValidTransactionAmount(input.amount)
  ) {
    throw new Error("INVALID_TRANSACTION_AMOUNT");
  }

  if (
    input.title !== undefined &&
    !isValidTransactionTitle(input.title)
  ) {
    throw new Error("INVALID_TRANSACTION_TITLE");
  }

  if (
    input.category !== undefined &&
    !isValidTransactionCategory(input.category)
  ) {
    throw new Error("INVALID_TRANSACTION_CATEGORY");
  }

  if (
    input.notes !== undefined &&
    !isValidTransactionNotes(input.notes)
  ) {
    throw new Error("INVALID_TRANSACTION_NOTES");
  }

  if (
    input.transaction_date !== undefined &&
    !isValidTransactionDate(input.transaction_date)
  ) {
    throw new Error("INVALID_TRANSACTION_DATE");
  }
}

function getTransactionError(
  message: string | undefined,
  fallback: string
): string {
  const allowedErrors = [
    "FUND_ACCOUNT_REQUIRED",
    "FUND_ACCOUNT_NOT_FOUND",
    "FUND_ACCOUNT_ARCHIVED",
    "FUND_ACCOUNT_DATE_MISMATCH",
    "ACCOUNTING_DATE_SETTLED",
    "ACCOUNT_BOOK_ARCHIVED",
    "ACCOUNT_BOOK_NOT_FOUND",
    "BOOK_CHANGE_FORBIDDEN",
  ];

  if (
    message &&
    allowedErrors.includes(message)
  ) {
    return message;
  }

  return fallback;
}

export async function getTransactions(
  bookId: string,
  date: string
): Promise<AccountTransaction[]> {
  validateId(bookId);

  if (!isValidTransactionDate(date)) {
    throw new Error("INVALID_TRANSACTION_DATE");
  }

  const supabase = createClient();

  const transactions: AccountTransaction[] = [];
  const seenIds = new Set<string>();

  const pageSize = 500;
  let offset = 0;

  while (true) {
    const { data, error } = await supabase
      .from("account_transactions")
      .select(TRANSACTION_COLUMNS)
      .eq("book_id", bookId)
      .eq("transaction_date", date)
      .eq("is_deleted", false)
      .order("created_at", { ascending: false })
      .order("id", { ascending: false })
      .range(offset, offset + pageSize - 1);

    if (error) {
      throw new Error("TRANSACTIONS_LOAD_FAILED");
    }

    const rows =
      (data ?? []) as AccountTransaction[];

    for (const row of rows) {
      validateId(row.id);
      validateId(row.created_by);

      if (
        row.book_id !== bookId ||
        row.transaction_date !== date ||
        row.is_deleted !== false ||
        !isValidTransactionAmount(Number(row.amount)) ||
        !TRANSACTION_TYPES.includes(row.transaction_type)
      ) {
        throw new Error("INVALID_TRANSACTION_RESPONSE");
      }

      if (seenIds.has(row.id)) {
        throw new Error("DUPLICATE_TRANSACTION_RESPONSE");
      }

      seenIds.add(row.id);

      transactions.push({
        ...row,
        amount: Number(row.amount),
      });
    }

    if (rows.length < pageSize) {
      break;
    }

    offset += rows.length;
  }

  return transactions;
}

export async function createTransaction(
  input: CreateTransactionInput
): Promise<AccountTransaction> {
  validateId(input.book_id);
  validateTransactionInput(input);

  const supabase = createClient();

  const { data, error } = await supabase
    .from("account_transactions")
    .insert({
      book_id: input.book_id,
      fund_account_id:
        input.fund_account_id ?? null,
      transaction_type: input.transaction_type,
      amount: input.amount,
      title: input.title.trim(),
      category: input.category.trim(),
      notes: input.notes.trim(),
      transaction_date: input.transaction_date,
    })
    .select(TRANSACTION_COLUMNS)
    .single();

  if (error || !data) {
    throw new Error(
      getTransactionError(
        error?.message,
        "TRANSACTION_CREATE_FAILED"
      )
    );
  }

  return data as AccountTransaction;
}

export async function updateTransaction(
  bookId: string,
  transactionId: string,
  input: UpdateTransactionInput
): Promise<AccountTransaction> {
  validateId(bookId);
  validateId(transactionId);
  validateTransactionInput(input);

  const changes: UpdateTransactionInput = {};

  if (input.fund_account_id !== undefined) {
    changes.fund_account_id =
      input.fund_account_id;
  }

  if (input.transaction_type !== undefined) {
    changes.transaction_type =
      input.transaction_type;
  }

  if (input.amount !== undefined) {
    changes.amount = input.amount;
  }

  if (input.title !== undefined) {
    changes.title = input.title.trim();
  }

  if (input.category !== undefined) {
    changes.category = input.category.trim();
  }

  if (input.notes !== undefined) {
    changes.notes = input.notes.trim();
  }

  if (input.transaction_date !== undefined) {
    changes.transaction_date =
      input.transaction_date;
  }

  if (input.is_deleted !== undefined) {
    if (typeof input.is_deleted !== "boolean") {
      throw new Error("INVALID_DELETE_STATUS");
    }

    changes.is_deleted = input.is_deleted;
  }

  if (Object.keys(changes).length === 0) {
    throw new Error("NO_TRANSACTION_CHANGES");
  }

  const supabase = createClient();

  const { data, error } = await supabase
    .from("account_transactions")
    .update(changes)
    .eq("id", transactionId)
    .eq("book_id", bookId)
    .eq("is_deleted", false)
    .select(TRANSACTION_COLUMNS)
    .single();

  if (error || !data) {
    throw new Error(
      getTransactionError(
        error?.message,
        "TRANSACTION_UPDATE_FAILED"
      )
    );
  }

  return data as AccountTransaction;
}

export async function deleteTransaction(
  bookId: string,
  transactionId: string
): Promise<void> {
  const uuidPattern =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

  if (
    !uuidPattern.test(bookId) ||
    !uuidPattern.test(transactionId)
  ) {
    throw new Error("INVALID_TRANSACTION");
  }

  const supabase = createClient();

  const { data, error } = await supabase.rpc(
    "mobile_soft_delete_transaction",
    {
      p_book_id: bookId,
      p_transaction_id: transactionId,
    }
  );

  if (error) {
    const allowedErrors = [
      "AUTH_REQUIRED",
      "INVALID_TRANSACTION",
      "BOOK_ACCESS_DENIED",
      "TRANSACTION_ACCESS_DENIED",
      "ACCOUNTING_DATE_SETTLED",
      "ACCOUNT_BOOK_ARCHIVED",
    ];

    const knownError = allowedErrors.find(
      (item) => error.message === item
    );

    throw new Error(
      knownError ?? "TRANSACTION_DELETE_FAILED"
    );
  }

  if (data !== true) {
    throw new Error("TRANSACTION_DELETE_FAILED");
  }
}