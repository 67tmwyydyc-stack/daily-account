import type {
  FixedExpenseItem,
  FixedExpenseSummary,
  FixedExpenseCategorySummary,
} from "./types";

import {
  calculateAnnualFixedExpense,
} from "./amount-engine";

import {
  addFinancialCents,
} from "@/lib/financial-calendar/money";

import {
  validateBudgetBookId,
} from "@/lib/monthly-budgets/validation";

import {
  isValidTransactionCategory,
} from "@/lib/transactions/config";

export function buildFixedExpenseSummary(
  bookId: string,
  items: FixedExpenseItem[]
): FixedExpenseSummary {
  bookId = validateBudgetBookId(bookId);

  if (items.length > 10000) {
    throw new Error("FIXED_EXPENSE_DATA_LIMIT");
  }

  const categories = new Map<
    string,
    FixedExpenseCategorySummary
  >();

  const seen = new Set<string>();

  let annualCents = 0;
  let activeCount = 0;
  let inactiveCount = 0;

  for (const item of items) {
    const id = validateBudgetBookId(item.id);

    if (
      item.bookId !== bookId ||
      seen.has(id) ||
      typeof item.active !== "boolean" ||
      !isValidTransactionCategory(item.category) ||
      item.category !== item.category.trim()
    ) {
      throw new Error("INVALID_FIXED_EXPENSE_ITEM");
    }

    seen.add(id);

    const annual = calculateAnnualFixedExpense(
      item.amountCents,
      item.frequency
    );

    if (!item.active) {
      inactiveCount++;
      continue;
    }

    annualCents = addFinancialCents(
      annualCents,
      annual
    );

    activeCount++;

    const current = categories.get(item.category) ?? {
      category: item.category,
      monthlyCents: 0,
      annualCents: 0,
      itemCount: 0,
    };

    current.annualCents = addFinancialCents(
      current.annualCents,
      annual
    );

    current.monthlyCents = Math.round(
      current.annualCents / 12
    );

    current.itemCount++;

    categories.set(item.category, current);
  }

  return {
    bookId,
    monthlyCents: Math.round(annualCents / 12),
    annualCents,
    activeCount,
    inactiveCount,
    categories: Array.from(
      categories.values()
    ).sort(
      (a, b) => b.annualCents - a.annualCents
    ),
  };
}
