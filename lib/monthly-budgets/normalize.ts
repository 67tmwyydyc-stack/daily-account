import { isFinancialTimestamp } from "../finance/timestamp";
import type { MonthlyBudget } from "./types";
import { MAX_MONTHLY_BUDGET_CENTS } from "./config";
import { toFinancialCents } from "@/lib/financial-calendar/money";
import {
  validateBudgetBookId,
  validateBudgetMonth,
  validateBudgetCategory,
} from "./validation";

export function normalizeMonthlyBudget(
  value: unknown,
  bookId: string,
  month: string
): MonthlyBudget {
  if (!value || typeof value !== "object") {
    throw new Error("INVALID_BUDGET_RESPONSE");
  }

  const row = value as Record<string, unknown>;

  if (
    typeof row.id !== "string" ||
    row.book_id !== bookId ||
    row.budget_month !== month ||
    (row.budget_scope !== "total" && row.budget_scope !== "category") ||
    typeof row.category !== "string" ||
    typeof row.updated_at !== "string" ||
    !isFinancialTimestamp(row.updated_at) ||
    (typeof row.amount !== "string" &&
     typeof row.amount !== "number")
  ) {
    throw new Error("INVALID_BUDGET_RESPONSE");
  }

  const amountCents = toFinancialCents(row.amount);

  if (
    amountCents <= 0 ||
    amountCents > MAX_MONTHLY_BUDGET_CENTS
  ) {
    throw new Error("INVALID_BUDGET_AMOUNT");
  }

  const category = validateBudgetCategory(
    row.budget_scope,
    row.category
  );

  if (category !== row.category) {
    throw new Error("INVALID_BUDGET_CATEGORY");
  }

  return {
    id: validateBudgetBookId(row.id),
    bookId: validateBudgetBookId(bookId),
    month: validateBudgetMonth(month),
    scope: row.budget_scope,
    category,
    amountCents,
    updatedAt: row.updated_at,
  };
}
