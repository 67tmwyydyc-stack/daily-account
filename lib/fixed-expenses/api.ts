import { createClient } from "@/lib/supabase/client";

import {
  FIXED_EXPENSE_FEATURES,
} from "./config";

import {
  normalizeFixedExpense,
  type FixedExpenseRecord,
} from "./normalize";

import {
  validateBudgetBookId,
} from "@/lib/monthly-budgets/validation";

export async function getFixedExpenseSnapshot(
  bookId: string
): Promise<FixedExpenseRecord[]> {
  if (!FIXED_EXPENSE_FEATURES.enabled) {
    throw new Error("FIXED_EXPENSE_DISABLED");
  }

  bookId = validateBudgetBookId(bookId);

  const supabase = createClient();

  const { data, error } = await supabase.rpc(
    "get_fixed_expense_snapshot",
    { p_book_id: bookId }
  );

  if (
    error ||
    !data ||
    data.book_id !== bookId ||
    !Array.isArray(data.items) ||
    data.items.length > 1000
  ) {
    throw new Error("FIXED_EXPENSE_LOAD_FAILED");
  }

  const records = data.items.map(
    (item: unknown) => normalizeFixedExpense(item, bookId)
  ) as FixedExpenseRecord[];

  const ids = new Set<string>();
  const sources = new Set<string>();

  for (const item of records) {
    if (
      ids.has(item.id) ||
      (
        item.recurringRuleId !== null &&
        sources.has(item.recurringRuleId)
      )
    ) {
      throw new Error("DUPLICATE_FIXED_EXPENSE");
    }

    ids.add(item.id);

    if (item.recurringRuleId) {
      sources.add(item.recurringRuleId);
    }
  }

  return records;
}
