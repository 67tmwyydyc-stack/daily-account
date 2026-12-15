import {
  BUDGET_WARNING_PERCENT,
  MAX_MONTHLY_BUDGET_CENTS,
} from "./config";

import type {
  BudgetUsage,
  BudgetHealth,
  MonthlyBudget,
  MonthlyBudgetSnapshot,
} from "./types";

import {
  addFinancialCents,
} from "@/lib/financial-calendar/money";

export function calculateBudgetUsage(
  budgetCents: number,
  spentCents: number
): BudgetUsage {
  if (
    !Number.isSafeInteger(budgetCents) ||
    !Number.isSafeInteger(spentCents) ||
    budgetCents <= 0 ||
    budgetCents > MAX_MONTHLY_BUDGET_CENTS ||
    spentCents < 0
  ) {
    throw new Error("INVALID_BUDGET_AMOUNT");
  }

  const remainingCents = addFinancialCents(
    budgetCents,
    -spentCents
  );

  const usagePercent =
    (spentCents / budgetCents) * 100;

  let health: BudgetHealth = "normal";

  if (spentCents > budgetCents) {
    health = "exceeded";
  } else if (spentCents === budgetCents) {
    health = "reached";
  } else if (
    usagePercent >= BUDGET_WARNING_PERCENT
  ) {
    health = "warning";
  }

  return {
    budgetCents,
    spentCents,
    remainingCents,
    exceededCents: Math.max(
      0,
      -remainingCents
    ),
    usagePercent,
    health,
  };
}

export function calculateMonthlyBudget(
  budget: MonthlyBudget,
  snapshot: MonthlyBudgetSnapshot
): BudgetUsage {
  if (
    budget.bookId !== snapshot.bookId ||
    budget.month !== snapshot.month
  ) {
    throw new Error("BUDGET_SCOPE_MISMATCH");
  }

  const spentCents =
    budget.scope === "total"
      ? snapshot.totalExpenseCents
      : snapshot.expenses
          .filter(
            item => item.category === budget.category
          )
          .reduce(
            (total, item) =>
              addFinancialCents(
                total,
                item.amountCents
              ),
            0
          );

  return calculateBudgetUsage(
    budget.amountCents,
    spentCents
  );
}
