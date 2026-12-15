import {
  MAX_FIXED_EXPENSE_CENTS,
} from "./config";

import type {
  FixedExpenseFrequency,
} from "./types";

import {
  toFinancialCents,
} from "@/lib/financial-calendar/money";

import {
  isValidTransactionCategory,
} from "@/lib/transactions/config";

export function validateFixedExpenseForm(input: {
  title: string;
  category: string;
  amount: string;
  frequency: FixedExpenseFrequency;
}) {
  const title = input.title.trim();
  const category = input.category.trim();

  if (title.length < 1 || title.length > 150) {
    throw new Error("INVALID_TITLE");
  }

  if (!isValidTransactionCategory(category)) {
    throw new Error("INVALID_CATEGORY");
  }

  if (!/^\d{1,9}(\.\d{1,2})?$/.test(input.amount)) {
    throw new Error("INVALID_AMOUNT");
  }

  const cents = toFinancialCents(input.amount);

  if (cents <= 0 || cents > MAX_FIXED_EXPENSE_CENTS) {
    throw new Error("INVALID_AMOUNT");
  }

  if (!["weekly", "monthly", "quarterly", "yearly"]
    .includes(input.frequency)) {
    throw new Error("INVALID_FREQUENCY");
  }

  return {
    title,
    category,
    amount: (cents / 100).toFixed(2),
    frequency: input.frequency,
  };
}
