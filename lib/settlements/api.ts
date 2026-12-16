import { createClient } from "@/lib/supabase/client";

import {
  getMalaysiaDate,
  isValidTransactionDate,
} from "@/lib/transactions/config";

export type SettlementStatus =
  | "settled"
  | "reopened";

export interface FundAccountSnapshotRow {
  account_id: string | null;
  account_name: string | null;
  account_type: string | null;
  account_scope: string | null;
  active_date: string | null;
  is_archived: boolean | null;
  sort_order: number | null;
  total_income: number;
  total_expense: number;
  net_income: number;
  transaction_count: number;
  transfer_in: number;
  transfer_out: number;
  transfer_count: number;
  net_cash_flow: number;
}

export interface FundAccountSnapshot {
  schema_version: 1;
  settlement_version: number;
  date: string;
  captured_at: string;
  accounts: FundAccountSnapshotRow[];
  transfers: {
    count: number;
    total_amount: number;
    records: import("@/lib/fund-accounts/transfers").FundAccountTransfer[];
  };
  total_income: number;
  total_expense: number;
  net_income: number;
  transaction_count: number;
}

export interface DailySettlement {
  fund_account_snapshot?: FundAccountSnapshot | null;
  id: string;
  book_id: string;
  settlement_date: string;
  total_income: number;
  total_expense: number;
  net_income: number;
  transaction_count: number;
  status: SettlementStatus;
  settled_by: string;
  settled_at: string;
  reopened_by: string | null;
  reopened_at: string | null;
  reopen_reason: string | null;
  settlement_version: number;
  created_at: string;
  updated_at: string;
}

const SETTLEMENT_COLUMNS =
  "id,book_id,settlement_date,total_income,total_expense,net_income,transaction_count,status,settled_by,settled_at,reopened_by,reopened_at,reopen_reason,settlement_version,created_at,updated_at,fund_account_snapshot";

export const MAX_REOPEN_REASON_LENGTH = 500;

function validateBookId(bookId: string): void {
  if (
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      bookId
    )
  ) {
    throw new Error("INVALID_BOOK_ID");
  }
}

function validateDate(
  date: string,
  allowFuture = false
): void {
  if (!isValidTransactionDate(date)) {
    throw new Error("INVALID_SETTLEMENT_DATE");
  }

  if (!allowFuture && date > getMalaysiaDate()) {
    throw new Error("FUTURE_SETTLEMENT_NOT_ALLOWED");
  }
}

export function isValidReopenReason(
  reason: string
): boolean {
  const length = Array.from(reason.trim()).length;

  return (
    length >= 1 &&
    length <= MAX_REOPEN_REASON_LENGTH
  );
}

function normalizeSettlement(
  data: unknown
): DailySettlement {
  const row = Array.isArray(data)
    ? data.length === 1
      ? data[0]
      : null
    : data;

  if (
    !row ||
    typeof row !== "object"
  ) {
    throw new Error("INVALID_SETTLEMENT_RESPONSE");
  }

  const settlement = row as DailySettlement;

  if (
    typeof settlement.id !== "string" ||
    typeof settlement.book_id !== "string" ||
    !isValidTransactionDate(
      settlement.settlement_date
    ) ||
    (
      settlement.status !== "settled" &&
      settlement.status !== "reopened"
    )
  ) {
    throw new Error("INVALID_SETTLEMENT_RESPONSE");
  }

  const totalIncome = Number(
    settlement.total_income
  );

  const totalExpense = Number(
    settlement.total_expense
  );

  const netIncome = Number(
    settlement.net_income
  );

  const transactionCount = Number(
    settlement.transaction_count
  );

  const version = Number(
    settlement.settlement_version
  );

  if (
    settlement.total_income == null ||
    settlement.total_expense == null ||
    settlement.net_income == null ||
    settlement.transaction_count == null ||
    settlement.settlement_version == null ||
    !Number.isFinite(totalIncome) ||
    !Number.isFinite(totalExpense) ||
    !Number.isFinite(netIncome) ||
    totalIncome < 0 ||
    totalExpense < 0 ||
    !Number.isSafeInteger(transactionCount) ||
    transactionCount < 0 ||
    !Number.isSafeInteger(version) ||
    version < 1
  ) {
    throw new Error("INVALID_SETTLEMENT_TOTALS");
  }

  const incomeCents = Math.round(totalIncome * 100);
  const expenseCents = Math.round(totalExpense * 100);
  const netCents = Math.round(netIncome * 100);

  if (
    !Number.isSafeInteger(incomeCents) ||
    !Number.isSafeInteger(expenseCents) ||
    !Number.isSafeInteger(netCents) ||
    Math.abs(totalIncome * 100 - incomeCents) > 0.0001 ||
    Math.abs(totalExpense * 100 - expenseCents) > 0.0001 ||
    Math.abs(netIncome * 100 - netCents) > 0.0001 ||
    incomeCents - expenseCents !== netCents
  ) {
    throw new Error("SETTLEMENT_TOTAL_MISMATCH");
  }

  return {
    ...settlement,
    total_income: totalIncome,
    total_expense: totalExpense,
    net_income: netIncome,
    transaction_count: transactionCount,
    settlement_version: version,
  };
}

export async function getDailySettlement(
  bookId: string,
  date: string
): Promise<DailySettlement | null> {
  validateBookId(bookId);
  validateDate(date, true);

  const supabase = createClient();

  const { data, error } = await supabase
    .from("daily_settlements")
    .select(SETTLEMENT_COLUMNS)
    .eq("book_id", bookId)
    .eq("settlement_date", date)
    .maybeSingle();

  if (error) {
    throw new Error("SETTLEMENT_LOAD_FAILED");
  }

  if (!data) {
    return null;
  }

  const settlement = normalizeSettlement(data);

  if (
    settlement.book_id !== bookId ||
    settlement.settlement_date !== date
  ) {
    throw new Error("SETTLEMENT_SCOPE_MISMATCH");
  }

  return settlement;
}

export async function settleAccountDay(
  bookId: string,
  date: string
): Promise<DailySettlement> {
  validateBookId(bookId);
  validateDate(date);

  const supabase = createClient();

  const { data, error } = await supabase.rpc(
    "settle_account_day",
    {
      p_book_id: bookId,
      p_date: date,
    }
  );

  if (error || !data) {
    throw new Error("SETTLEMENT_FAILED");
  }

  const settlement = normalizeSettlement(data);

  if (
    settlement.book_id !== bookId ||
    settlement.settlement_date !== date ||
    settlement.status !== "settled"
  ) {
    throw new Error("INVALID_SETTLEMENT_RESPONSE");
  }

  return settlement;
}

export async function reopenAccountDay(
  bookId: string,
  date: string,
  reason: string
): Promise<DailySettlement> {
  validateBookId(bookId);
  validateDate(date);

  if (!isValidReopenReason(reason)) {
    throw new Error("INVALID_REOPEN_REASON");
  }

  const supabase = createClient();

  const { data, error } = await supabase.rpc(
    "reopen_account_day",
    {
      p_book_id: bookId,
      p_date: date,
      p_reason: reason.trim(),
    }
  );

  if (error || !data) {
    throw new Error("REOPEN_FAILED");
  }

  const settlement = normalizeSettlement(data);

  if (
    settlement.book_id !== bookId ||
    settlement.settlement_date !== date ||
    settlement.status !== "reopened"
  ) {
    throw new Error("INVALID_REOPEN_RESPONSE");
  }

  return settlement;
}

export type BookDayStatus =
  | "unsettled"
  | "settled"
  | "reopened";

export async function getBookDayStatus(
  bookId: string,
  date: string
): Promise<BookDayStatus> {
  validateBookId(bookId);
  validateDate(date, true);

  const supabase = createClient();

  const { data, error } = await supabase.rpc(
    "get_book_day_status",
    {
      p_book_id: bookId,
      p_date: date,
    }
  );

  if (
    error ||
    (
      data !== "unsettled" &&
      data !== "settled" &&
      data !== "reopened"
    )
  ) {
    throw new Error("SETTLEMENT_STATUS_LOAD_FAILED");
  }

  return data;
}