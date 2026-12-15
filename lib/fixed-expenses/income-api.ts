import { createClient } from "@/lib/supabase/client";

import {
  FIXED_EXPENSE_FEATURES,
  type FixedExpensePeriod,
} from "./config";

import {
  validateBudgetBookId,
} from "@/lib/monthly-budgets/validation";

import {
  toFinancialCents,
  addFinancialCents,
} from "@/lib/financial-calendar/money";

export interface FixedIncomeHistory {
  bookId: string;
  months: FixedExpensePeriod;
  totalIncomeCents: number;
  averageIncomeCents: number;
  history: {
    month: string;
    amountCents: number;
  }[];
}

export async function getFixedIncomeHistory(
  bookId: string,
  months: FixedExpensePeriod
): Promise<FixedIncomeHistory> {
  if (!FIXED_EXPENSE_FEATURES.enabled) {
    throw new Error("FIXED_EXPENSE_DISABLED");
  }

  bookId = validateBudgetBookId(bookId);

  if (![3, 6, 12].includes(months)) {
    throw new Error("INVALID_PERIOD");
  }

  const supabase = createClient();

  const { data, error } = await supabase.rpc(
    "get_fixed_expense_income_history",
    {
      p_book_id: bookId,
      p_months: months,
    }
  );

  if (
    error ||
    !data ||
    data.book_id !== bookId ||
    data.months !== months ||
    !Array.isArray(data.history) ||
    data.history.length !== months
  ) {
    throw new Error("INCOME_HISTORY_FAILED");
  }

  const seen = new Set<string>();
  let sum = 0;

  const history = data.history.map(
    (row: { month: string; amount: string }) => {
      if (
        typeof row.month !== "string" ||
        !/^\d{4}-\d{2}-01$/.test(row.month) ||
        seen.has(row.month)
      ) {
        throw new Error("INVALID_INCOME_MONTH");
      }

      seen.add(row.month);

      const amountCents = toFinancialCents(row.amount);

      if (amountCents < 0) {
        throw new Error("INVALID_INCOME_AMOUNT");
      }

      sum = addFinancialCents(sum, amountCents);

      return {
        month: row.month,
        amountCents,
      };
    }
  );

  const totalIncomeCents =
    toFinancialCents(data.total_income);

  const averageIncomeCents =
    toFinancialCents(data.average_income);

  if (
    totalIncomeCents !== sum ||
    averageIncomeCents !== Math.round(sum / months)
  ) {
    throw new Error("INCOME_TOTAL_MISMATCH");
  }

  return {
    bookId,
    months,
    totalIncomeCents,
    averageIncomeCents,
    history,
  };
}
