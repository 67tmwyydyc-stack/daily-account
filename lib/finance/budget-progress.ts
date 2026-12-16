import {
  toCents,
  subtractCents,
} from "./money";

export function calculateBudgetProgress(
  budget: number | string,
  spent: number | string
) {
  const budgetCents = toCents(budget);
  const spentCents = toCents(spent);

  if (budgetCents <= 0 || spentCents < 0) {
    throw new Error("INVALID_BUDGET");
  }

  const remainingCents = subtractCents(
    budgetCents,
    spentCents
  );

  return {
    budgetCents,
    spentCents,
    remainingCents,
    exceeded: remainingCents < 0,
    percentage: spentCents / budgetCents * 100,
  };
}