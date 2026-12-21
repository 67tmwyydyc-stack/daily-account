import { isFinancialTimestamp } from "../finance/timestamp";
import type { BudgetScope } from "./types";

import {
  validateBudgetBookId,
  validateBudgetMonth,
  validateBudgetCategory,
  parseBudgetAmount,
} from "./validation";

export interface SaveMonthlyBudgetInput {
  bookId: string;
  month: string;
  scope: BudgetScope;
  category: string;
  amount: string;
  expectedUpdatedAt: string | null;
}

export function prepareBudgetSave(
  input: SaveMonthlyBudgetInput
) {
  const bookId = validateBudgetBookId(input.bookId);
  const month = validateBudgetMonth(input.month);

  const category = validateBudgetCategory(
    input.scope,
    input.category
  );

  const cents = parseBudgetAmount(input.amount);

  if (
    input.expectedUpdatedAt !== null &&
    (
      typeof input.expectedUpdatedAt !== "string" ||
      !isFinancialTimestamp(input.expectedUpdatedAt)
    )
  ) {
    throw new Error("INVALID_BUDGET_VERSION");
  }

  return {
    bookId,
    month,
    scope: input.scope,
    category,
    amount: (cents / 100).toFixed(2),
    expectedUpdatedAt: input.expectedUpdatedAt,
  };
}
