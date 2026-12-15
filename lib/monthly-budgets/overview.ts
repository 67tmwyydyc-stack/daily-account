import { calculateMonthlyBudget } from "./budget-engine";

import type {
  MonthlyBudgetSnapshot,
  MonthlyBudget,
  BudgetUsage,
} from "./types";

export interface BudgetOverviewItem {
  budget: MonthlyBudget;
  usage: BudgetUsage;
}

export function buildBudgetOverview(
  snapshot: MonthlyBudgetSnapshot
) {
  const items: BudgetOverviewItem[] =
    snapshot.budgets.map(budget => ({
      budget,
      usage: calculateMonthlyBudget(
        budget,
        snapshot
      ),
    }));

  const totalBudget =
    items.find(item => item.budget.scope === "total")
    ?? null;

  const categoryBudgets = items
    .filter(item => item.budget.scope === "category")
    .sort((a, b) => {
      const difference =
        b.usage.usagePercent -
        a.usage.usagePercent;

      return difference ||
        a.budget.category.localeCompare(
          b.budget.category
        );
    });

  return {
    bookId: snapshot.bookId,
    month: snapshot.month,
    totalExpenseCents: snapshot.totalExpenseCents,
    totalBudget,
    categoryBudgets,
    warningCount: items.filter(
      item => item.usage.health === "warning"
    ).length,
    reachedCount: items.filter(
      item => item.usage.health === "reached"
    ).length,
    exceededCount: items.filter(
      item => item.usage.health === "exceeded"
    ).length,
  };
}
