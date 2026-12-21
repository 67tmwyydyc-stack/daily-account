import { isFinancialTimestamp } from "../finance/timestamp";
import { createClient } from "@/lib/supabase/client";

import {
  getMalaysiaDate,
  isValidTransactionDate,
  isValidTransactionAmount,
  isValidTransactionNotes,
} from "@/lib/transactions/config";

export interface FundAccountTransfer {
  id: string;
  book_id: string;
  from_account_id: string;
  to_account_id: string;
  amount: number;
  transfer_date: string;
  notes: string;
  created_by: string;
  is_deleted: boolean;
  created_at: string;
  updated_at: string;
}

export interface CreateFundAccountTransferInput {
  book_id: string;
  from_account_id: string;
  to_account_id: string;
  amount: number;
  transfer_date: string;
  notes: string;
}

export interface FundTransferTotals {
  transferIn: number;
  transferOut: number;
  netTransfer: number;
  transferCount: number;
}

const TRANSFER_COLUMNS =
  "id,book_id,from_account_id,to_account_id,amount,transfer_date,notes,created_by,is_deleted,created_at,updated_at";

const PAGE_SIZE = 500;

function validateId(id: string): void {
  if (
    typeof id !== "string" ||
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)
  ) {
    throw new Error("INVALID_ID");
  }
}

function normalizeTransfer(
  value: unknown
): FundAccountTransfer {
  const row = Array.isArray(value)
    ? value.length === 1
      ? value[0]
      : null
    : value;

  if (!row || typeof row !== "object") {
    throw new Error("INVALID_TRANSFER_RESPONSE");
  }

  const data = row as Record<string, unknown>;

  for (const key of [
    "id",
    "book_id",
    "from_account_id",
    "to_account_id",
    "created_by",
  ]) {
    if (typeof data[key] !== "string") {
      throw new Error("INVALID_TRANSFER_RESPONSE");
    }

    validateId(data[key]);
  }

  const amount =
    typeof data.amount === "number" ||
    typeof data.amount === "string"
      ? Number(data.amount)
      : NaN;

  if (
    !/^\d{1,9}(\.\d{1,2})?$/.test(String(data.amount)) ||
    !isValidTransactionAmount(amount) ||
    String(data.from_account_id).toLowerCase() === String(data.to_account_id).toLowerCase() ||
    typeof data.transfer_date !== "string" ||
    !isValidTransactionDate(data.transfer_date) ||
    typeof data.notes !== "string" ||
    !isValidTransactionNotes(data.notes) ||
    typeof data.is_deleted !== "boolean" ||
    !isFinancialTimestamp(data.created_at) ||
    !isFinancialTimestamp(data.updated_at)
  ) {
    throw new Error("INVALID_TRANSFER_RESPONSE");
  }

  return {
    id: data.id as string,
    book_id: data.book_id as string,
    from_account_id:
      data.from_account_id as string,
    to_account_id:
      data.to_account_id as string,
    amount,
    transfer_date: data.transfer_date,
    notes: data.notes,
    created_by: data.created_by as string,
    is_deleted: data.is_deleted,
    created_at: data.created_at,
    updated_at: data.updated_at,
  };
}

function getTransferError(
  message: string | undefined,
  fallback: string
): string {
  const allowedErrors = [
    "AUTH_REQUIRED",
    "INVALID_TRANSFER_ACCOUNT",
    "INVALID_TRANSFER_AMOUNT",
    "INVALID_TRANSFER_DATE",
    "INVALID_TRANSFER_NOTES",
    "SAME_FUND_ACCOUNT",
    "TRANSFER_ACCESS_DENIED",
    "TRANSFER_NOT_FOUND",
    "TRANSFER_ALREADY_DELETED",
    "TRANSFER_CHANGE_FORBIDDEN",
    "FUND_ACCOUNT_NOT_FOUND",
    "FUND_ACCOUNT_ARCHIVED",
    "FUND_ACCOUNT_DATE_MISMATCH",
    "ACCOUNTING_DATE_SETTLED",
    "ACCOUNT_BOOK_ARCHIVED",
    "ACCOUNT_BOOK_NOT_FOUND",
  ];

  if (
    message &&
    allowedErrors.includes(message)
  ) {
    return message;
  }

  return fallback;
}

export async function getFundAccountTransfers(
  bookId: string,
  date: string
): Promise<FundAccountTransfer[]> {
  validateId(bookId);

  if (!isValidTransactionDate(date)) {
    throw new Error("INVALID_TRANSFER_DATE");
  }

  const supabase = createClient();

  const transfers: FundAccountTransfer[] = [];
  const seen = new Set<string>();

  let offset = 0;

  while (true) {
    const { data, error } = await supabase
      .from("fund_account_transfers")
      .select(TRANSFER_COLUMNS)
      .eq("book_id", bookId)
      .eq("transfer_date", date)
      .eq("is_deleted", false)
      .order("created_at", {
        ascending: false,
      })
      .order("id", {
        ascending: false,
      })
      .range(
        offset,
        offset + PAGE_SIZE - 1
      );

    if (error) {
      throw new Error("TRANSFERS_LOAD_FAILED");
    }

    if (!Array.isArray(data) || data.length > PAGE_SIZE) {
      throw new Error("INVALID_FUND_PAGE");
    }
    const rows = data;

    for (const row of rows) {
      const transfer = normalizeTransfer(row);

      if (
        transfer.book_id !== bookId ||
        transfer.transfer_date !== date ||
        transfer.is_deleted
      ) {
        throw new Error(
          "INVALID_TRANSFER_RESPONSE"
        );
      }

      const key = transfer.id.toLowerCase();
      if (seen.has(key)) throw new Error("DUPLICATE_TRANSFER");
      seen.add(key);
      transfers.push(transfer);
    }

    if (rows.length < PAGE_SIZE) {
      break;
    }

    offset += rows.length;
  }

  return transfers;
}

export async function createFundAccountTransfer(
  input: CreateFundAccountTransferInput,
  requestId: string = crypto.randomUUID()
): Promise<FundAccountTransfer> {
  validateId(requestId);
  validateId(input.book_id);
  validateId(input.from_account_id);
  validateId(input.to_account_id);

  if (
    input.from_account_id.toLowerCase() ===
    input.to_account_id.toLowerCase()
  ) {
    throw new Error("SAME_FUND_ACCOUNT");
  }

  if (!isValidTransactionAmount(input.amount)) {
    throw new Error("INVALID_TRANSFER_AMOUNT");
  }

  if (
    !isValidTransactionDate(
      input.transfer_date
    ) ||
    input.transfer_date > getMalaysiaDate()
  ) {
    throw new Error("INVALID_TRANSFER_DATE");
  }

  if (!isValidTransactionNotes(input.notes) || Array.from(input.notes).length > 1000) {
    throw new Error("INVALID_TRANSFER_NOTES");
  }

  const supabase = createClient();

  const { data, error } = await supabase.rpc(
    "create_fund_transfer_idempotent",
    {
      p_book_id: input.book_id,
      p_request_id: requestId,
      p_from_account_id:
        input.from_account_id,
      p_to_account_id:
        input.to_account_id,
      p_amount: input.amount,
      p_transfer_date:
        input.transfer_date,
      p_notes: input.notes.trim(),
    }
  );

  if (error || !data) {
    throw new Error(
      getTransferError(
        error?.message,
        "TRANSFER_CREATE_FAILED"
      )
    );
  }

  const transfer = normalizeTransfer(data);

  if (
    transfer.book_id !==
      input.book_id.toLowerCase() ||
    transfer.from_account_id !==
      input.from_account_id.toLowerCase() ||
    transfer.to_account_id !==
      input.to_account_id.toLowerCase() ||
    transfer.transfer_date !==
      input.transfer_date ||
    transfer.amount !== input.amount ||
    transfer.notes !== input.notes.trim() ||
    transfer.is_deleted
  ) {
    throw new Error(
      "INVALID_TRANSFER_RESPONSE"
    );
  }

  return transfer;
}

export async function deleteFundAccountTransfer(
  bookId: string,
  transferId: string
): Promise<FundAccountTransfer> {
  validateId(bookId);
  validateId(transferId);

  const supabase = createClient();

  const { data, error } = await supabase.rpc(
    "delete_fund_account_transfer",
    {
      p_book_id: bookId,
      p_transfer_id: transferId,
    }
  );

  if (error || !data) {
    throw new Error(
      getTransferError(
        error?.message,
        "TRANSFER_DELETE_FAILED"
      )
    );
  }

  const transfer = normalizeTransfer(data);

  if (
    transfer.book_id !== bookId.toLowerCase() ||
    transfer.id !== transferId.toLowerCase() ||
    !transfer.is_deleted
  ) {
    throw new Error(
      "INVALID_TRANSFER_RESPONSE"
    );
  }

  return transfer;
}

export function calculateFundTransferTotals(
  accountId: string,
  transfers: FundAccountTransfer[],
  date: string
): FundTransferTotals {
  validateId(accountId);

  if (!isValidTransactionDate(date)) {
    throw new Error("INVALID_TRANSFER_DATE");
  }

  let inCents = 0;
  let outCents = 0;
  let transferCount = 0;

  const seen = new Set<string>();

  for (const transfer of transfers) {
    if (
      transfer.is_deleted ||
      transfer.transfer_date !== date ||
      seen.has(transfer.id.toLowerCase())
    ) {
      continue;
    }

    const incoming =
      transfer.to_account_id === accountId;

    const outgoing =
      transfer.from_account_id === accountId;

    if (!incoming && !outgoing) {
      continue;
    }

    seen.add(transfer.id.toLowerCase());

    if (
      !isValidTransactionAmount(
        transfer.amount
      ) ||
      (incoming && outgoing)
    ) {
      throw new Error(
        "INVALID_TRANSFER_AMOUNT"
      );
    }

    const cents = Math.round(
      transfer.amount * 100
    );

    if (incoming) {
      inCents += cents;
    }

    if (outgoing) {
      outCents += cents;
    }

    transferCount += 1;

    if (
      !Number.isSafeInteger(inCents) ||
      !Number.isSafeInteger(outCents)
    ) {
      throw new Error(
        "TRANSFER_TOTAL_OVERFLOW"
      );
    }
  }

  return {
    transferIn: inCents / 100,
    transferOut: outCents / 100,
    netTransfer:
      (inCents - outCents) / 100,
    transferCount,
  };
}