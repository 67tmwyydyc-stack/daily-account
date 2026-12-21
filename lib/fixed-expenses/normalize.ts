import { isFinancialTimestamp } from "../finance/timestamp";
import type {
  FixedExpenseItem,
  FixedExpenseFrequency,
} from "./types";

import {
  validateBudgetBookId,
} from "@/lib/monthly-budgets/validation";

import {
  toFinancialCents,
} from "@/lib/financial-calendar/money";

import {
  MAX_FIXED_EXPENSE_CENTS,
} from "./config";

export interface FixedExpenseRecord extends FixedExpenseItem {
  recurringRuleId: string | null;
  configuredActive: boolean;
  updatedAt: string;
}

export function normalizeFixedExpense(
  value: unknown,
  bookId: string
): FixedExpenseRecord {
  if (!value || typeof value !== "object") {
    throw new Error("INVALID_FIXED_EXPENSE");
  }

  const row = value as Record<string, unknown>;

  if (
    typeof row.id !== "string" ||
    row.book_id !== bookId ||
    typeof row.title !== "string" ||
    row.title.trim().length < 1 ||
    row.title.length > 150 ||
    typeof row.category !== "string" ||
    row.category.trim().length < 1 ||
    row.category.length > 80 ||
    typeof row.is_active !== "boolean" ||
    typeof row.configured_active !== "boolean" ||
    typeof row.updated_at !== "string" ||
    !isFinancialTimestamp(row.updated_at) ||
    typeof row.frequency !== "string" ||
    !["weekly", "monthly", "quarterly", "yearly"]
      .includes(row.frequency) ||
    typeof row.amount !== "string"
  ) {
    throw new Error("INVALID_FIXED_EXPENSE");
  }

  const amountCents = toFinancialCents(row.amount);

  if (
    amountCents <= 0 ||
    amountCents > MAX_FIXED_EXPENSE_CENTS
  ) {
    throw new Error("INVALID_FIXED_EXPENSE_AMOUNT");
  }

  if (
    row.recurring_rule_id !== null &&
    typeof row.recurring_rule_id !== "string"
  ) {
    throw new Error("INVALID_RECURRING_SOURCE");
  }

  return {
    id: validateBudgetBookId(row.id),
    bookId,
    title: row.title,
    category: row.category,
    amountCents,
    frequency: row.frequency as FixedExpenseFrequency,
    active: row.is_active,
    configuredActive: row.configured_active,
    recurringRuleId:
      typeof row.recurring_rule_id === "string"
        ? validateBudgetBookId(row.recurring_rule_id)
        : null,
    updatedAt: row.updated_at,
  };
}
