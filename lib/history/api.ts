import { createClient } from "@/lib/supabase/client";

import {
  isValidTransactionDate,
  type AccountTransaction,
} from "@/lib/transactions/config";

import { isFinancialTimestamp } from "../finance/timestamp";
import {
  normalizeSettlement,
  type DailySettlement,
} from "@/lib/settlements/api";

export type TransactionHistoryAction =
  | "created"
  | "updated"
  | "deleted"
  | "restored";

export type SettlementHistoryAction =
  | "settled"
  | "reopened"
  | "resettled";

export interface TransactionHistoryRecord {
  id: string;
  book_id: string;
  transaction_id: string;
  action: TransactionHistoryAction;
  changed_by: string | null;
  old_data: AccountTransaction | null;
  new_data: AccountTransaction | null;
  changed_at: string;
}

export interface SettlementHistoryRecord {
  id: string;
  book_id: string;
  settlement_id: string;
  settlement_date: string;
  action: SettlementHistoryAction;
  changed_by: string | null;
  old_data: DailySettlement | null;
  new_data: DailySettlement;
  changed_at: string;
}

export interface HistoryPage<T> {
  records: T[];
  hasMore: boolean;
  nextPage: number;
}

const PAGE_SIZE = 30;

const SETTLEMENT_COLUMNS =
  "id,book_id,settlement_date,total_income,total_expense,net_income,transaction_count,status,settled_by,settled_at,reopened_by,reopened_at,reopen_reason,settlement_version,created_at,updated_at,fund_account_snapshot";

const TRANSACTION_HISTORY_COLUMNS =
  "id,book_id,transaction_id,action,changed_by,old_data,new_data,changed_at";

const SETTLEMENT_HISTORY_COLUMNS =
  "id,book_id,settlement_id,settlement_date,action,changed_by,old_data,new_data,changed_at";

function validateId(id: string): void {
  if (
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      id
    )
  ) {
    throw new Error("INVALID_HISTORY_ID");
  }
}

function validateDate(date: string): void {
  if (!isValidTransactionDate(date)) {
    throw new Error("INVALID_HISTORY_DATE");
  }
}

function getPageRange(page: number) {
  if (
    !Number.isSafeInteger(page) ||
    page < 0 ||
    page > 100000
  ) {
    throw new Error("INVALID_HISTORY_PAGE");
  }

  const from = page * PAGE_SIZE;

  return {
    from,
    to: from + PAGE_SIZE,
  };
}

function historyRows<T extends { id: string; book_id: string }>(
  data: unknown, bookId: string
): T[] {
  if (!Array.isArray(data) || data.length > PAGE_SIZE + 1) throw new Error("INVALID_HISTORY_PAGE");
  const ids = new Set<string>();
  for (const row of data) {
    if (!row || row.book_id !== bookId || ids.has(row.id)) throw new Error("INVALID_HISTORY_SCOPE");
    validateId(row.id);
    ids.add(row.id);
  }
  return data;
}

function createHistoryPage<T>(
  records: T[],
  page: number
): HistoryPage<T> {
  return {
    records: records.slice(0, PAGE_SIZE),
    hasMore: records.length > PAGE_SIZE,
    nextPage: page + 1,
  };
}

export async function getSettlementHistory(
  bookId: string,
  startDate: string,
  endDate: string,
  page = 0
): Promise<HistoryPage<DailySettlement>> {
  validateId(bookId);
  validateDate(startDate);
  validateDate(endDate);

  if (startDate > endDate) {
    throw new Error("INVALID_HISTORY_DATE_RANGE");
  }

  const { from, to } = getPageRange(page);

  const supabase = createClient();

  const { data, error } = await supabase
    .from("daily_settlements")
    .select(SETTLEMENT_COLUMNS)
    .eq("book_id", bookId)
    .gte("settlement_date", startDate)
    .lte("settlement_date", endDate)
    .order("settlement_date", {
      ascending: false,
    })
    .order("id", {
      ascending: false,
    })
    .range(from, to);

  if (error) {
    throw new Error("SETTLEMENT_HISTORY_LOAD_FAILED");
  }

  return createHistoryPage(
    historyRows<DailySettlement>(data, bookId).map(row => {
      if (row.settlement_date < startDate || row.settlement_date > endDate) {
        throw new Error("INVALID_HISTORY_DATE_RANGE");
      }
      return normalizeSettlement(row);
    }),
    page
  );
}

export async function getTransactionEditHistory(
  bookId: string,
  transactionId?: string,
  page = 0
): Promise<HistoryPage<TransactionHistoryRecord>> {
  validateId(bookId);

  if (transactionId !== undefined) {
    validateId(transactionId);
  }

  const { from, to } = getPageRange(page);

  const supabase = createClient();

  let query = supabase
    .from("transaction_edit_history")
    .select(TRANSACTION_HISTORY_COLUMNS)
    .eq("book_id", bookId);

  if (transactionId !== undefined) {
    query = query.eq(
      "transaction_id",
      transactionId
    );
  }

  const { data, error } = await query
    .order("changed_at", {
      ascending: false,
    })
    .order("id", {
      ascending: false,
    })
    .range(from, to);

  if (error) {
    throw new Error("TRANSACTION_HISTORY_LOAD_FAILED");
  }

  return createHistoryPage(
    historyRows<TransactionHistoryRecord>(data, bookId).map(row => {
      validateId(row.transaction_id);
      if (
        (transactionId !== undefined && row.transaction_id !== transactionId) ||
        !isFinancialTimestamp(row.changed_at) ||
        !["created","updated","deleted","restored"].includes(row.action)
      ) throw new Error("INVALID_TRANSACTION_HISTORY");
      for (const item of [row.old_data, row.new_data]) {
        if (item !== null && (item.book_id !== bookId || item.id !== row.transaction_id)) {
          throw new Error("INVALID_HISTORY_SCOPE");
        }
      }
      return row;
    }),
    page
  );
}

export async function getSettlementEditHistory(
  bookId: string,
  date?: string,
  page = 0
): Promise<HistoryPage<SettlementHistoryRecord>> {
  validateId(bookId);

  if (date !== undefined) {
    validateDate(date);
  }

  const { from, to } = getPageRange(page);

  const supabase = createClient();

  let query = supabase
    .from("settlement_edit_history")
    .select(SETTLEMENT_HISTORY_COLUMNS)
    .eq("book_id", bookId);

  if (date !== undefined) {
    query = query.eq(
      "settlement_date",
      date
    );
  }

  const { data, error } = await query
    .order("changed_at", {
      ascending: false,
    })
    .order("id", {
      ascending: false,
    })
    .range(from, to);

  if (error) {
    throw new Error("SETTLEMENT_EDIT_HISTORY_LOAD_FAILED");
  }

  return createHistoryPage(
    historyRows<SettlementHistoryRecord>(data, bookId).map(row => {
      validateId(row.settlement_id);
      validateDate(row.settlement_date);
      if (
        (date !== undefined && date !== row.settlement_date) ||
        !isFinancialTimestamp(row.changed_at) ||
        !["settled","reopened","resettled"].includes(row.action)
      ) throw new Error("INVALID_SETTLEMENT_HISTORY");
      function checked(value: DailySettlement) {
        const item = normalizeSettlement(value);
        if (item.book_id !== bookId || item.id !== row.settlement_id ||
            item.settlement_date !== row.settlement_date) throw new Error("INVALID_HISTORY_SCOPE");
        return item;
      }
      return { ...row, old_data: row.old_data === null ? null : checked(row.old_data),
        new_data: checked(row.new_data) };
    }),
    page
  );
}