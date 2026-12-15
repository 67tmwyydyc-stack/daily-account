import type {
  FixedExpenseFrequency,
} from "./types";

import {
  MAX_FIXED_EXPENSE_CENTS,
} from "./config";

export function calculateAnnualFixedExpense(
  amountCents: number,
  frequency: FixedExpenseFrequency
): number {
  if (
    !Number.isSafeInteger(amountCents) ||
    amountCents <= 0 ||
    amountCents > MAX_FIXED_EXPENSE_CENTS
  ) {
    throw new Error("INVALID_FIXED_EXPENSE_AMOUNT");
  }

  const multipliers = {
    weekly: 52,
    monthly: 12,
    quarterly: 4,
    yearly: 1,
  };

  if (
    !Object.prototype.hasOwnProperty.call(
      multipliers,
      frequency
    )
  ) {
    throw new Error("INVALID_FIXED_EXPENSE_FREQUENCY");
  }

  const annualCents =
    amountCents * multipliers[frequency];

  if (!Number.isSafeInteger(annualCents)) {
    throw new Error("FIXED_EXPENSE_OVERFLOW");
  }

  return annualCents;
}

export function calculateMonthlyFixedExpense(
  amountCents: number,
  frequency: FixedExpenseFrequency
): number {
  return Math.round(
    calculateAnnualFixedExpense(
      amountCents,
      frequency
    ) / 12
  );
}
