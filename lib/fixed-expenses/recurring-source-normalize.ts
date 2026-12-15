import {
  validateBudgetBookId,
} from "@/lib/monthly-budgets/validation";

import {
  toFinancialCents,
} from "@/lib/financial-calendar/money";

import {
  MAX_FIXED_EXPENSE_CENTS,
} from "./config";

import type {
  FixedExpenseFrequency,
} from "./types";

import type {
  FixedExpenseRecurringSource,
} from "./recurring-source-types";

export function normalizeFixedExpenseRecurringSources(
  value: unknown,
  requestedBookId: string
): FixedExpenseRecurringSource[] {
  const bookId = validateBudgetBookId(requestedBookId);

  if (!value || typeof value !== "object") {
    throw new Error("INVALID_RECURRING_RESPONSE");
  }

  const response = value as Record<string, unknown>;

  if (
    response.book_id !== bookId ||
    !Array.isArray(response.items) ||
    response.items.length > 10000
  ) {
    throw new Error("INVALID_RECURRING_RESPONSE");
  }

  const seen = new Set<string>();

  return response.items.map(value => {
    if (!value || typeof value !== "object") {
      throw new Error("INVALID_RECURRING_SOURCE");
    }

    const row = value as Record<string, unknown>;

    if (
      typeof row.rule_id !== "string" ||
      row.book_id !== bookId ||
      typeof row.title !== "string" ||
      row.title.trim().length < 1 ||
      row.title.length > 150 ||
      typeof row.category !== "string" ||
      row.category.trim().length < 1 ||
      row.category.length > 80 ||
      typeof row.amount !== "string" ||
      typeof row.frequency !== "string" ||
      !["weekly", "monthly", "quarterly", "yearly"]
        .includes(row.frequency) ||
      typeof row.next_due_date !== "string" ||
      !/^\d{4}-\d{2}-\d{2}$/.test(row.next_due_date)
    ) {
      throw new Error("INVALID_RECURRING_SOURCE");
    }

    const ruleId = validateBudgetBookId(row.rule_id);

    if (seen.has(ruleId)) {
      throw new Error("DUPLICATE_RECURRING_SOURCE");
    }

    seen.add(ruleId);

    const amountCents = toFinancialCents(row.amount);

    if (
      amountCents <= 0 ||
      amountCents > MAX_FIXED_EXPENSE_CENTS
    ) {
      throw new Error("INVALID_RECURRING_AMOUNT");
    }

    const date = new Date(
      `${row.next_due_date}T00:00:00.000Z`
    );

    if (
      !Number.isFinite(date.getTime()) ||
      date.toISOString().slice(0, 10) !==
        row.next_due_date
    ) {
      throw new Error("INVALID_RECURRING_DATE");
    }

    return {
      ruleId,
      bookId,
      title: row.title,
      category: row.category,
      amountCents,
      frequency: row.frequency as FixedExpenseFrequency,
      nextDueDate: row.next_due_date,
    };
  });
}
