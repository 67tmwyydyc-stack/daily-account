import type {
  FixedExpenseComparison,
} from "./types";

import {
  addFinancialCents,
} from "@/lib/financial-calendar/money";

export function compareFixedExpenseWithIncome(
  monthlyFixedCents: number,
  monthlyIncomeCents: number
): FixedExpenseComparison {
  if (
    !Number.isSafeInteger(monthlyFixedCents) ||
    !Number.isSafeInteger(monthlyIncomeCents) ||
    monthlyFixedCents < 0 ||
    monthlyIncomeCents < 0
  ) {
    throw new Error("INVALID_FIXED_EXPENSE_COMPARISON");
  }

  const estimatedRemainingCents =
    addFinancialCents(
      monthlyIncomeCents,
      -monthlyFixedCents
    );

  return {
    monthlyFixedCents,
    monthlyIncomeCents,
    estimatedRemainingCents,
    fixedExpensePercent:
      monthlyIncomeCents > 0
        ? (
            monthlyFixedCents /
            monthlyIncomeCents
          ) * 100
        : null,
    hasShortfall:
      estimatedRemainingCents < 0,
  };
}
