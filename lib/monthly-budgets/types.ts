export type BudgetScope =
  | "total"
  | "category";

export type BudgetHealth =
  | "normal"
  | "warning"
  | "reached"
  | "exceeded";

export interface MonthlyBudget {
  id: string;
  bookId: string;
  month: string;
  scope: BudgetScope;
  category: string;
  amountCents: number;
  updatedAt: string;
}

export interface MonthlyCategoryExpense {
  category: string;
  amountCents: number;
}

export interface MonthlyBudgetSnapshot {
  bookId: string;
  month: string;
  budgets: MonthlyBudget[];
  expenses: MonthlyCategoryExpense[];
  totalExpenseCents: number;
}

export interface BudgetUsage {
  budgetCents: number;
  spentCents: number;
  remainingCents: number;
  exceededCents: number;
  usagePercent: number;
  health: BudgetHealth;
}
