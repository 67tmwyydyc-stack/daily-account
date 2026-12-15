import type { FixedExpensePeriod } from "./config";

import { getFixedExpenseSnapshot } from "./api";
import { getFixedIncomeHistory } from "./income-api";
import { buildFixedExpenseSummary } from "./summary-engine";

import {
  compareFixedExpenseWithIncome,
} from "./comparison-engine";

import {
  validateBudgetBookId,
} from "@/lib/monthly-budgets/validation";

export async function loadFixedExpenseAnalysis(
  bookId: string,
  period: FixedExpensePeriod
) {
  bookId = validateBudgetBookId(bookId);

  const [items, income] = await Promise.all([
    getFixedExpenseSnapshot(bookId),
    getFixedIncomeHistory(bookId, period),
  ]);

  const summary = buildFixedExpenseSummary(
    bookId,
    items
  );

  const comparison = compareFixedExpenseWithIncome(
    summary.monthlyCents,
    income.averageIncomeCents
  );

  return {
    bookId,
    period,
    items,
    income,
    summary,
    comparison,
  };
}

export type FixedExpenseAnalysis = Awaited<
  ReturnType<typeof loadFixedExpenseAnalysis>
>;
