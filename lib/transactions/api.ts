import { isFinancialTimestamp } from "../finance/timestamp";
import { createClient } from "@/lib/supabase/client";

import {
  TRANSACTION_TYPES,
  parseAmountToCents,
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

function checkedTransaction(
  row: AccountTransaction, bookId: string, expected: UpdateTransactionInput, id?: string
): AccountTransaction {
  if (!row || row.book_id !== bookId || (id !== undefined && row.id !== id) ||
      row.is_deleted !== (expected.is_deleted ?? false) ||
      !isFinancialTimestamp(row.created_at) || !isFinancialTimestamp(row.updated_at) ||
      typeof row.title !== "string" || typeof row.category !== "string" ||
      typeof row.notes !== "string" || typeof row.transaction_date !== "string" ||
      !TRANSACTION_TYPES.includes(row.transaction_type)) {
    throw new Error("INVALID_TRANSACTION_RESPONSE");
  }
  validateId(row.id);
  validateId(row.created_by);
  if (row.fund_account_id !== null) validateId(row.fund_account_id);
  const cents = typeof row.amount === "number" || typeof row.amount === "string"
    ? parseAmountToCents(String(row.amount)) : null;
  if (cents === null) throw new Error("INVALID_TRANSACTION_AMOUNT");
  const result = { ...row, amount: cents / 100 };
  validateTransactionInput(result);
  for (const [key, value] of Object.entries(expected)) {
    if (result[key as keyof AccountTransaction] !== value) throw new Error("INVALID_TRANSACTION_RESPONSE");
  }
  return result;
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
    "TRANSACTION_VERSION_CONFLICT",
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

    if (!Array.isArray(data) || data.length > pageSize) throw new Error("INVALID_TRANSACTION_RESPONSE");
    const rows = data;
    for (const item of rows) {
      const row = checkedTransaction(item, bookId, { transaction_date: date });
      const canonicalId = row.id.toLowerCase();
      if (seenIds.has(canonicalId)) throw new Error("DUPLICATE_TRANSACTION_RESPONSE");
      seenIds.add(canonicalId);
      transactions.push(row);
    }

    if (rows.length < pageSize) {
      break;
    }

    offset += rows.length;
  }

  return transactions;
}

export async function recoverTransactionRequest(
  bookId: string,
  requestId: string
): Promise<string | null> {
  validateId(bookId);
  validateId(requestId);

  const supabase = createClient();
  const { data: auth, error: authError } =
    await supabase.auth.getUser();

  if (authError || !auth.user) {
    throw new Error("AUTH_REQUIRED");
  }

  const actorId = auth.user.id;
  const { data, error } = await supabase.rpc(
    "mobile_get_transaction_request",
    {
      p_book_id: bookId,
      p_request_id: requestId,
    }
  );

  if (
    error || !data ||
    data.bookId !== bookId ||
    data.requestId !== requestId
  ) {
    throw new Error("TRANSACTION_CREATE_UNCONFIRMED");
  }

  const { data: latest, error: latestError } =
    await supabase.auth.getUser();

  if (latestError || latest.user?.id !== actorId) {
    throw new Error("AUTH_REQUIRED");
  }

  if (data.status === "unconfirmed") return null;

  if (data.status !== "committed") {
    throw new Error("TRANSACTION_CREATE_UNCONFIRMED");
  }

  validateId(data.transactionId);
  return data.transactionId;
}
export async function createTransaction(
  input: CreateTransactionInput,
  requestId: string = crypto.randomUUID(),
  expectedActorId?: string
): Promise<AccountTransaction> {
  validateId(input.book_id);
  validateId(requestId);
  validateTransactionInput(input);

  if (Array.from(input.notes).length > 1000) {
    throw new Error("TRANSACTION_NOTES_TOO_LONG");
  }

  const supabase = createClient();
  const { data: auth, error: authError } =
    await supabase.auth.getUser();

  if (authError || !auth.user) {
    throw new Error("AUTH_REQUIRED");
  }

  const actorId = auth.user.id;

  if (expectedActorId && actorId !== expectedActorId) {
    throw new Error("AUTH_REQUIRED");
  }
  validateId(actorId);

  const { data: transactionId, error } =
    await supabase.rpc("mobile_create_transaction", {
      p_book_id: input.book_id,
      p_request_id: requestId,
      p_fund_account_id: input.fund_account_id ?? null,
      p_transaction_type: input.transaction_type,
      p_amount: input.amount,
      p_title: input.title.trim(),
      p_category: input.category.trim(),
      p_notes: input.notes.trim(),
      p_date: input.transaction_date,
    });

  if (error || typeof transactionId !== "string") {
    throw new Error(getTransactionError(
      error?.message,
      "TRANSACTION_CREATE_UNCONFIRMED"
    ));
  }

  validateId(transactionId);

  const { data, error: readError } = await supabase
    .from("account_transactions")
    .select(TRANSACTION_COLUMNS)
    .eq("id", transactionId)
    .eq("book_id", input.book_id)
    .eq("created_by", actorId)
    .eq("is_deleted", false)
    .single();

  if (readError || !data || data.created_by !== actorId) {
    throw new Error("TRANSACTION_CREATE_UNCONFIRMED");
  }

  const { data: latest, error: latestError } =
    await supabase.auth.getUser();

  if (latestError || latest.user?.id !== actorId) {
    throw new Error("TRANSACTION_CREATE_UNCONFIRMED");
  }

  return checkedTransaction(data, input.book_id, {
    fund_account_id: input.fund_account_id ?? null,
    amount: input.amount,
    transaction_type: input.transaction_type,
    transaction_date: input.transaction_date,
    title: input.title.trim(),
    category: input.category.trim(),
    notes: input.notes.trim(),
  }, transactionId);
}

export async function updateTransaction(
  bookId: string,
  transactionId: string,
  input: UpdateTransactionInput,
  expectedUpdatedAt: string
): Promise<AccountTransaction> {
  validateId(bookId);
  validateId(transactionId);
  if (!isFinancialTimestamp(expectedUpdatedAt)) throw new Error("INVALID_TRANSACTION_VERSION");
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

  if (changes.is_deleted !== undefined) {
    throw new Error("USE_TRANSACTION_DELETE_ACTION");
  }

  const { data, error } = await supabase.rpc(
    "web_update_transaction",
    {
      p_book_id: bookId,
      p_transaction_id: transactionId,
      p_expected_updated_at: expectedUpdatedAt,
      p_changes: changes,
    }
  );

  if (error || !data) {
    throw new Error(
      getTransactionError(
        error?.message,
        "TRANSACTION_UPDATE_FAILED"
      )
    );
  }

  return checkedTransaction(data, bookId, changes, transactionId);
}

export async function deleteTransaction(
  bookId: string,
  transactionId: string
): Promise<void> {
  const uuidPattern =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

  if (
    typeof bookId !== "string" ||
    typeof transactionId !== "string" ||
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