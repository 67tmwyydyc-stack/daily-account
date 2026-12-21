import { createClient } from "@/lib/supabase/client";

import {
  parseAmountToCents,
  isValidTransactionDate,
  type AccountTransaction,
} from "@/lib/transactions/config";

export interface ReportTotals {
  income: number;
  expense: number;
  net: number;
  count: number;
}

export interface ReportDay extends ReportTotals {
  date: string;
  status: "settled" | "reopened" | "unsettled";
}

export interface ReportCategory {
  name: string;
  amount: number;
  count: number;
}

export interface ReportFundAccount extends ReportTotals {
  accountId: string | null;
}

export interface FinancialReport {
  startDate: string;
  endDate: string;
  totals: ReportTotals;
  days: ReportDay[];
  incomeCategories: ReportCategory[];
  expenseCategories: ReportCategory[];
  fundAccounts: ReportFundAccount[];
  settledDays: number;
  reopenedDays: number;
  unsettledDays: number;
}

const COLUMNS =
  "id,book_id,fund_account_id,created_by,transaction_type,amount,title,category,notes,transaction_date,is_deleted,created_at,updated_at";

const PAGE_SIZE = 500;
const MAX_REPORT_DAYS = 366;

function validateRange(
  bookId: string,
  startDate: string,
  endDate: string
) {
  if (
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(bookId)
  ) {
    throw new Error("INVALID_BOOK_ID");
  }

  if (
    !isValidTransactionDate(startDate) ||
    !isValidTransactionDate(endDate) ||
    startDate > endDate
  ) {
    throw new Error("INVALID_REPORT_DATE_RANGE");
  }

  const start = Date.parse(`${startDate}T00:00:00Z`);
  const end = Date.parse(`${endDate}T00:00:00Z`);

  const days = Math.round(
    (end - start) / 86400000
  ) + 1;

  if (
    !Number.isSafeInteger(days) ||
    days < 1 ||
    days > MAX_REPORT_DAYS
  ) {
    throw new Error("REPORT_RANGE_TOO_LARGE");
  }
}

function toCents(value: unknown): number {
  const cents = typeof value === "number" || typeof value === "string"
    ? parseAmountToCents(String(value)) : null;
  if (cents === null) throw new Error("INVALID_REPORT_AMOUNT");
  return cents;
}

function safeAdd(a: number, b: number): number {
  const result = a + b;

  if (!Number.isSafeInteger(result)) {
    throw new Error("REPORT_AMOUNT_OVERFLOW");
  }

  return result;
}

function emptyTotals(): ReportTotals {
  return {
    income: 0,
    expense: 0,
    net: 0,
    count: 0,
  };
}

function addTransaction(
  totals: ReportTotals,
  type: "income" | "expense",
  cents: number
) {
  if (type === "income") {
    totals.income = safeAdd(totals.income, cents);
  } else if (type === "expense") {
    totals.expense = safeAdd(totals.expense, cents);
  } else {
    throw new Error("INVALID_TRANSACTION_TYPE");
  }

  totals.net = safeAdd(
    totals.income,
    -totals.expense
  );

  totals.count = safeAdd(totals.count, 1);
}

function toMoney(totals: ReportTotals): ReportTotals {
  return {
    income: totals.income / 100,
    expense: totals.expense / 100,
    net: totals.net / 100,
    count: totals.count,
  };
}

function addCategory(
  map: Map<string, ReportCategory>,
  name: string,
  cents: number
) {
  const category = map.get(name) ?? {
    name,
    amount: 0,
    count: 0,
  };

  category.amount = safeAdd(category.amount, cents);
  category.count = safeAdd(category.count, 1);

  map.set(name, category);
}

function categoryResults(
  map: Map<string, ReportCategory>
): ReportCategory[] {
  return Array.from(map.values())
    .sort((a, b) => b.amount - a.amount)
    .map((row) => ({
      ...row,
      amount: row.amount / 100,
    }));
}

export async function getFinancialReport(
  bookId: string,
  startDate: string,
  endDate: string
): Promise<FinancialReport> {
  validateRange(bookId, startDate, endDate);

  const supabase = createClient();

  const totals = emptyTotals();

  const daily = new Map<string, ReportDay>();

  const incomeCategories =
    new Map<string, ReportCategory>();

  const expenseCategories =
    new Map<string, ReportCategory>();

  const accounts =
    new Map<string | null, ReportFundAccount>();

  const seen = new Set<string>();

  const cursor = new Date(`${startDate}T00:00:00Z`);
  const end = new Date(`${endDate}T00:00:00Z`);

  while (cursor <= end) {
    const date = cursor.toISOString().slice(0, 10);

    daily.set(date, {
      date,
      status: "unsettled",
      ...emptyTotals(),
    });

    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }

  const { data: settlements, error: settlementError } =
    await supabase
      .from("daily_settlements")
      .select("book_id,settlement_date,status")
      .eq("book_id", bookId)
      .gte("settlement_date", startDate)
      .lte("settlement_date", endDate);

  if (settlementError) {
    throw new Error("REPORT_SETTLEMENTS_LOAD_FAILED");
  }

  if (!Array.isArray(settlements)) throw new Error("INVALID_REPORT_SETTLEMENTS");
  for (const row of settlements) {
    const day = daily.get(row?.settlement_date);
    if (!day || row.book_id !== bookId || day.status !== "unsettled" ||
        (row.status !== "settled" && row.status !== "reopened")) {
      throw new Error("INVALID_REPORT_SETTLEMENTS");
    }
    day.status = row.status;
  }

  let offset = 0;

  while (true) {
    const { data, error } = await supabase
      .from("account_transactions")
      .select(COLUMNS)
      .eq("book_id", bookId)
      .eq("is_deleted", false)
      .gte("transaction_date", startDate)
      .lte("transaction_date", endDate)
      .order("transaction_date", { ascending: true })
      .order("id", { ascending: true })
      .range(offset, offset + PAGE_SIZE - 1);

    if (error) {
      throw new Error("REPORT_TRANSACTIONS_LOAD_FAILED");
    }

    if (!Array.isArray(data) || data.length > PAGE_SIZE) throw new Error("INVALID_REPORT_PAGE");
    const rows = data as AccountTransaction[];

    for (const row of rows) {
      if (
        !row || !row.id || typeof row.id !== "string" ||
        row.book_id !== bookId ||
        row.is_deleted !== false ||
        seen.has(row.id)
      ) {
        throw new Error("INVALID_REPORT_ROW");
      }

      const day = daily.get(row.transaction_date);

      if (!day) throw new Error("INVALID_REPORT_DATE");

      seen.add(row.id);

      const cents = toCents(row.amount);
      const type = row.transaction_type;

      addTransaction(totals, type, cents);
      addTransaction(day, type, cents);

      const category = row.category?.trim() || "";

      addCategory(
        type === "income"
          ? incomeCategories
          : expenseCategories,
        category,
        cents
      );

      const accountId = row.fund_account_id ?? null;

      const account = accounts.get(accountId) ?? {
        accountId,
        ...emptyTotals(),
      };

      addTransaction(account, type, cents);

      accounts.set(accountId, account);
    }

    if (rows.length < PAGE_SIZE) {
      break;
    }

    offset += rows.length;
  }

  const days: ReportDay[] =
    Array.from(daily.values()).map((day) => ({
      date: day.date,
      status: day.status,
      ...toMoney(day),
    }));

  return {
    startDate,
    endDate,
    totals: toMoney(totals),
    days,
    incomeCategories: categoryResults(incomeCategories),
    expenseCategories: categoryResults(expenseCategories),

    fundAccounts: Array.from(accounts.values())
      .sort((a, b) => b.income - a.income)
      .map((account) => ({
        accountId: account.accountId,
        ...toMoney(account),
      })),

    settledDays: days.filter(
      (day) => day.status === "settled"
    ).length,

    reopenedDays: days.filter(
      (day) => day.status === "reopened"
    ).length,

    unsettledDays: days.filter(
      (day) => day.status === "unsettled"
    ).length,
  };
}