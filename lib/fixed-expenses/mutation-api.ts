import { isFinancialTimestamp } from "../finance/timestamp";
import { createClient } from "@/lib/supabase/client";

import {
  FIXED_EXPENSE_FEATURES,
  MAX_FIXED_EXPENSE_CENTS,
} from "./config";

import type {
  FixedExpenseFrequency,
} from "./types";

import {
  validateBudgetBookId,
} from "@/lib/monthly-budgets/validation";

import {
  toFinancialCents,
} from "@/lib/financial-calendar/money";

export type FixedExpenseSource =
  | {
      type: "manual";
      title: string;
      category: string;
      amount: string;
      frequency: FixedExpenseFrequency;
    }
  | {
      type: "recurring";
      ruleId: string;
    };

function requireEditing() {
  if (
    !FIXED_EXPENSE_FEATURES.enabled ||
    !FIXED_EXPENSE_FEATURES.editing
  ) {
    throw new Error("FIXED_EXPENSE_EDITING_DISABLED");
  }
}

function prepareSource(source: FixedExpenseSource) {
  if (source.type === "recurring") {
    return {
      p_title: null,
      p_category: null,
      p_amount: null,
      p_frequency: null,
    };
  }

  const title = source.title.trim();
  const category = source.category.trim();

  if (
    title.length < 1 ||
    title.length > 150 ||
    category.length < 1 ||
    category.length > 80 ||
    !/^\d{1,9}(\.\d{1,2})?$/.test(source.amount) ||
    !["weekly", "monthly", "quarterly", "yearly"]
      .includes(source.frequency)
  ) {
    throw new Error("INVALID_FIXED_EXPENSE");
  }

  const cents = toFinancialCents(source.amount);

  if (
    cents <= 0 ||
    cents > MAX_FIXED_EXPENSE_CENTS
  ) {
    throw new Error("INVALID_FIXED_EXPENSE_AMOUNT");
  }

  return {
    p_title: title,
    p_category: category,
    p_amount: (cents / 100).toFixed(2),
    p_frequency: source.frequency,
  };
}

export async function createFixedExpense(
  bookId: string,
  requestId: string,
  source: FixedExpenseSource
): Promise<void> {
  requireEditing();

  bookId = validateBudgetBookId(bookId);
  requestId = validateBudgetBookId(requestId);

  const supabase = createClient();

  const { data, error } = await supabase.rpc(
    "create_fixed_expense",
    {
      p_book_id: bookId,
      p_id: requestId,
      ...prepareSource(source),
      p_recurring_rule_id:
        source.type === "recurring"
          ? validateBudgetBookId(source.ruleId)
          : null,
    }
  );

  if (
    error ||
    !data ||
    data.id !== requestId ||
    data.book_id !== bookId
  ) {
    throw new Error("FIXED_EXPENSE_SAVE_FAILED");
  }
}

export async function updateFixedExpense(
  bookId: string,
  id: string,
  source: FixedExpenseSource,
  active: boolean,
  expectedUpdatedAt: string
): Promise<void> {
  requireEditing();

  bookId = validateBudgetBookId(bookId);
  id = validateBudgetBookId(id);

  if (
    typeof active !== "boolean" ||
    !isFinancialTimestamp(expectedUpdatedAt)
  ) {
    throw new Error("INVALID_REQUEST");
  }

  const supabase = createClient();

  const { data, error } = await supabase.rpc(
    "update_fixed_expense",
    {
      p_book_id: bookId,
      p_id: id,
      ...prepareSource(source),
      p_active: active,
      p_expected_updated_at: expectedUpdatedAt,
    }
  );

  if (
    error ||
    !data ||
    data.id !== id ||
    data.book_id !== bookId
  ) {
    throw new Error("FIXED_EXPENSE_UPDATE_FAILED");
  }
}
