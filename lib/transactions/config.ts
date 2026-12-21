export const TRANSACTION_TYPES = [
  "income",
  "expense",
] as const;

export type TransactionType =
  (typeof TRANSACTION_TYPES)[number];

export const INCOME_CATEGORIES = [
  "sales",
  "salary",
  "service",
  "commission",
  "refund",
  "other",
] as const;

export const EXPENSE_CATEGORIES = [
  "ingredients",
  "beverages",
  "supplies",
  "salary",
  "rent",
  "utilities",
  "water",
  "electricity",
  "internet",
  "transport",
  "maintenance",
  "equipment",
  "marketing",
  "food",
  "shopping",
  "medical",
  "education",
  "other",
] as const;

export interface AccountTransaction {
  fund_account_id: string | null;
  id: string;
  book_id: string;
  created_by: string;
  transaction_type: TransactionType;
  amount: number;
  title: string;
  category: string;
  notes: string;
  transaction_date: string;
  is_deleted: boolean;
  created_at: string;
  updated_at: string;
}

export interface CreateTransactionInput {
  fund_account_id?: string | null;
  book_id: string;
  transaction_type: TransactionType;
  amount: number;
  title: string;
  category: string;
  notes: string;
  transaction_date: string;
}

export type UpdateTransactionInput =
  Partial<Omit<CreateTransactionInput, "book_id">> & {
    is_deleted?: boolean;
  };

export interface TransactionTotals {
  totalIncome: number;
  totalExpense: number;
  netIncome: number;
  transactionCount: number;
}

export const MAX_TRANSACTION_AMOUNT = 999999999.99;
export const MAX_TITLE_LENGTH = 150;
export const MAX_CATEGORY_LENGTH = 80;
export const MAX_NOTES_LENGTH = 2000;

export function getMalaysiaDate(
  date: Date = new Date()
): string {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kuala_Lumpur",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);

  const year = parts.find(
    (part) => part.type === "year"
  )?.value;

  const month = parts.find(
    (part) => part.type === "month"
  )?.value;

  const day = parts.find(
    (part) => part.type === "day"
  )?.value;

  return `${year}-${month}-${day}`;
}

export function isValidTransactionDate(
  value: string
): boolean {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const date = new Date(`${value}T00:00:00Z`);

  return (
    !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === value &&
    value >= "0001-01-01"
  );
}

export function parseAmountToCents(
  value: string
): number | null {
  if (typeof value !== "string") return null;
  const clean = value.trim();

  if (!/^\d{1,9}(\.\d{1,2})?$/.test(clean)) {
    return null;
  }

  const [whole, fraction = ""] = clean.split(".");

  const cents =
    Number(whole) * 100 +
    Number(fraction.padEnd(2, "0"));

  if (
    !Number.isSafeInteger(cents) ||
    cents <= 0 ||
    cents > 99999999999
  ) {
    return null;
  }

  return cents;
}

export function isValidTransactionAmount(
  amount: number
): boolean {
  return (
    Number.isFinite(amount) &&
    amount > 0 &&
    amount <= MAX_TRANSACTION_AMOUNT &&
    parseAmountToCents(String(amount)) !== null
  );
}

export function isValidTransactionTitle(
  title: string
): boolean {
  if (typeof title !== "string" || title.includes("\0")) return false;
  const length = Array.from(title.trim()).length;

  return length <= MAX_TITLE_LENGTH;
}

export function isValidTransactionCategory(
  category: string
): boolean {
  if (typeof category !== "string" || category.includes("\0")) return false;
  const length = Array.from(category.trim()).length;

  return length >= 1 && length <= MAX_CATEGORY_LENGTH;
}

export function isValidTransactionNotes(
  notes: string
): boolean {
  return typeof notes === "string" && !notes.includes("\0") && Array.from(notes).length <= MAX_NOTES_LENGTH;
}

export function getTransactionCategories(
  type: TransactionType
): readonly string[] {
  return type === "income"
    ? INCOME_CATEGORIES
    : EXPENSE_CATEGORIES;
}

export function formatMoney(
  amount: number
): string {
  return new Intl.NumberFormat("en-MY", {
    style: "currency",
    currency: "MYR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function calculateTransactionTotals(
  transactions: AccountTransaction[]
): TransactionTotals {
  let incomeCents = 0;
  let expenseCents = 0;
  let transactionCount = 0;

  for (const transaction of transactions) {
    if (transaction.is_deleted) {
      continue;
    }

    if (typeof transaction.amount !== "number" && typeof transaction.amount !== "string") {
      throw new Error("INVALID_TRANSACTION_AMOUNT");
    }
    const cents = parseAmountToCents(
      String(transaction.amount)
    );

    if (cents === null) {
      throw new Error("INVALID_TRANSACTION_AMOUNT");
    }

    if (transaction.transaction_type === "income") {
      incomeCents += cents;
    } else if (
      transaction.transaction_type === "expense"
    ) {
      expenseCents += cents;
    } else {
      throw new Error("INVALID_TRANSACTION_TYPE");
    }

    if (
      !Number.isSafeInteger(incomeCents) ||
      !Number.isSafeInteger(expenseCents)
    ) {
      throw new Error("TRANSACTION_TOTAL_OVERFLOW");
    }

    transactionCount += 1;
  }

  return {
    totalIncome: incomeCents / 100,
    totalExpense: expenseCents / 100,
    netIncome: (incomeCents - expenseCents) / 100,
    transactionCount,
  };
}