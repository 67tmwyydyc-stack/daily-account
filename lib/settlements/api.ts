import { toCents } from "@/lib/finance/money";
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

function settlementCents(value: unknown): number {
  if (typeof value === "number" || typeof value === "string") {
    try {
      return toCents(value);
    } catch {
      throw new Error("INVALID_SETTLEMENT_TOTALS");
    }
  }
  throw new Error("INVALID_SETTLEMENT_TOTALS");
}

function settlementCount(value: unknown): number {
  if (typeof value === "number") return value;
  if (typeof value === "string" && /^(0|[1-9]\d*)$/.test(value)) {
    return Number(value);
  }
  throw new Error("INVALID_SETTLEMENT_TOTALS");
}

export function normalizeSettlement(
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

  const incomeCents = settlementCents(settlement.total_income);
  const expenseCents = settlementCents(settlement.total_expense);
  const netCents = settlementCents(settlement.net_income);
  const transactionCount = settlementCount(settlement.transaction_count);
  const version = settlementCount(settlement.settlement_version);

  if (
    incomeCents < 0 ||
    expenseCents < 0 ||
    !Number.isSafeInteger(transactionCount) ||
    transactionCount < 0 ||
    !Number.isSafeInteger(version) ||
    version < 1
  ) {
    throw new Error("INVALID_SETTLEMENT_TOTALS");
  }

  if (incomeCents - expenseCents !== netCents) {
    throw new Error("SETTLEMENT_TOTAL_MISMATCH");
  }

  const snapshot = settlement.fund_account_snapshot;
  if (snapshot != null) {
    if (
      snapshot.schema_version !== 1 ||
      snapshot.date !== settlement.settlement_date ||
      snapshot.settlement_version !== version ||
      !Array.isArray(snapshot.accounts) ||
      !Array.isArray(snapshot.transfers?.records) ||
      snapshot.transfers.count !== snapshot.transfers.records.length ||
      settlementCents(snapshot.total_income) !== incomeCents ||
      settlementCents(snapshot.total_expense) !== expenseCents ||
      settlementCents(snapshot.net_income) !== netCents ||
      snapshot.transaction_count !== transactionCount
    ) throw new Error("INVALID_SETTLEMENT_SNAPSHOT");

    const seen = new Set<string | null>();
    let income = 0, expense = 0, count = 0, incoming = 0, outgoing = 0;
    for (const row of snapshot.accounts) {
      if (row.account_id !== null) validateBookId(row.account_id);
      const credit = settlementCents(row.total_income);
      const debit = settlementCents(row.total_expense);
      const received = settlementCents(row.transfer_in);
      const sent = settlementCents(row.transfer_out);
      if (
        seen.has(row.account_id) || credit < 0 || debit < 0 || received < 0 || sent < 0 ||
        !Number.isSafeInteger(row.transaction_count) || row.transaction_count < 0 ||
        credit - debit !== settlementCents(row.net_income) ||
        credit - debit + received - sent !== settlementCents(row.net_cash_flow)
      ) throw new Error("INVALID_SETTLEMENT_SNAPSHOT");
      seen.add(row.account_id);
      income += credit;
      expense += debit;
      count += row.transaction_count;
      incoming += received;
      outgoing += sent;
    }
    const flows = new Map(snapshot.accounts.map(row => [
      row.account_id, { received: 0, sent: 0, count: 0 }
    ]));
    const transfers = new Set<string>();
    let moved = 0;
    for (const item of snapshot.transfers.records) {
      validateBookId(item.id);
      const amount = settlementCents(item.amount);
      if (
        transfers.has(item.id) || item.book_id !== settlement.book_id ||
        item.transfer_date !== snapshot.date || item.is_deleted !== false ||
        item.from_account_id === item.to_account_id || amount <= 0 ||
        !seen.has(item.from_account_id) || !seen.has(item.to_account_id)
      ) throw new Error("INVALID_SETTLEMENT_SNAPSHOT");
      const from = flows.get(item.from_account_id);
      const to = flows.get(item.to_account_id);
      if (!from || !to) throw new Error("INVALID_SETTLEMENT_SNAPSHOT");
      from.sent += amount;
      from.count++;
      to.received += amount;
      to.count++;
      transfers.add(item.id);
      moved += amount;
    }
    for (const row of snapshot.accounts) {
      const flow = flows.get(row.account_id);
      if (!flow || flow.received !== settlementCents(row.transfer_in) ||
          flow.sent !== settlementCents(row.transfer_out) || flow.count !== row.transfer_count) {
        throw new Error("INVALID_SETTLEMENT_SNAPSHOT");
      }
    }
    if (
      income !== incomeCents || expense !== expenseCents || count !== transactionCount ||
      incoming !== moved || outgoing !== moved || moved !== settlementCents(snapshot.transfers.total_amount)
    ) throw new Error("INVALID_SETTLEMENT_SNAPSHOT");
  }

  return {
    ...settlement,
    total_income: incomeCents / 100,
    total_expense: expenseCents / 100,
    net_income: netCents / 100,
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