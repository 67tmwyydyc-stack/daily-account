import { validateBudgetBookId, validateBudgetMonth } from "./validation";
import type {
  MonthlyBudgetSnapshot,
  MonthlyCategoryExpense,
} from "./types";

import { normalizeMonthlyBudget } from "./normalize";
import {
  toFinancialCents,
  addFinancialCents,
} from "@/lib/financial-calendar/money";

export function normalizeBudgetSnapshot(
  value: unknown,
  bookId: string,
  month: string
): MonthlyBudgetSnapshot {
  validateBudgetBookId(bookId);
  validateBudgetMonth(month);
  if (!value || typeof value !== "object") {
    throw new Error("INVALID_BUDGET_SNAPSHOT");
  }

  const row = value as Record<string, unknown>;

  if (
    row.book_id !== bookId ||
    row.budget_month !== month ||
    !Array.isArray(row.budgets) ||
    !Array.isArray(row.expenses) ||
    row.budgets.length > 1000 ||
    row.expenses.length > 10000 ||
    (typeof row.total_expense !== "number" &&
     typeof row.total_expense !== "string")
  ) {
    throw new Error("INVALID_BUDGET_SNAPSHOT");
  }

  const budgetKeys = new Set<string>();
  const budgetIds = new Set<string>();

  const budgets = row.budgets.map((item: unknown) => {
    const budget = normalizeMonthlyBudget(
      item,
      bookId,
      month
    );

    const key = JSON.stringify([
      budget.scope,
      budget.category,
    ]);

    if (
      budgetKeys.has(key) ||
      budgetIds.has(budget.id)
    ) {
      throw new Error("DUPLICATE_BUDGET");
    }

    budgetKeys.add(key);
    budgetIds.add(budget.id);

    return budget;
  });

  const categories = new Set<string>();
  let sum = 0;

  const expenses: MonthlyCategoryExpense[] =
    row.expenses.map((item: unknown) => {
      if (!item || typeof item !== "object") {
        throw new Error("INVALID_CATEGORY_EXPENSE");
      }

      const expense = item as Record<string, unknown>;

      if (
        typeof expense.category !== "string" ||
        expense.category !== expense.category.trim() ||
        categories.has(expense.category) ||
        (typeof expense.amount !== "number" &&
         typeof expense.amount !== "string")
      ) {
        throw new Error("INVALID_CATEGORY_EXPENSE");
      }

      const amountCents = toFinancialCents(
        expense.amount
      );

      if (amountCents < 0) {
        throw new Error("INVALID_CATEGORY_EXPENSE");
      }

      categories.add(expense.category);
      sum = addFinancialCents(sum, amountCents);

      return {
        category: expense.category,
        amountCents,
      };
    });

  const totalExpenseCents = toFinancialCents(
    row.total_expense
  );

  if (totalExpenseCents !== sum) {
    throw new Error("BUDGET_TOTAL_MISMATCH");
  }

  return {
    bookId,
    month,
    budgets,
    expenses,
    totalExpenseCents,
  };
}
