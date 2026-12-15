import { createClient } from "@/lib/supabase/client";
import { MONTHLY_BUDGET_FEATURES } from "./config";
import { normalizeBudgetSnapshot } from "./snapshot";
import {
  validateBudgetBookId,
  validateBudgetMonth,
} from "./validation";

import type { MonthlyBudgetSnapshot } from "./types";

export async function getMonthlyBudgetSnapshot(
  bookId: string,
  month: string
): Promise<MonthlyBudgetSnapshot> {
  if (!MONTHLY_BUDGET_FEATURES.enabled) {
    throw new Error("MONTHLY_BUDGET_DISABLED");
  }

  bookId = validateBudgetBookId(bookId);
  month = validateBudgetMonth(month);

  const supabase = createClient();

  const { data, error } = await supabase.rpc(
    "get_monthly_budget_snapshot",
    {
      p_book_id: bookId,
      p_budget_month: month,
    }
  );

  if (error || !data) {
    const allowed = [
      "AUTH_REQUIRED",
      "BOOK_ACCESS_DENIED",
      "INVALID_BUDGET_MONTH",
      "BUDGET_DATA_LIMIT",
    ];

    throw new Error(
      error && allowed.includes(error.message)
        ? error.message
        : "BUDGET_LOAD_FAILED"
    );
  }

  return normalizeBudgetSnapshot(
    data,
    bookId,
    month
  );
}
