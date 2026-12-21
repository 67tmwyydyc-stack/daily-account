import { isFinancialTimestamp } from "../finance/timestamp";
import { toFinancialCents } from "@/lib/financial-calendar/money";
import { createClient } from "@/lib/supabase/client";
import { MONTHLY_BUDGET_FEATURES } from "./config";
import { normalizeMonthlyBudget } from "./normalize";
import { prepareBudgetSave } from "./save-input";
import { validateBudgetBookId } from "./validation";

import type { SaveMonthlyBudgetInput } from "./save-input";
import type { MonthlyBudget } from "./types";

function requireEditing() {
  if (
    !MONTHLY_BUDGET_FEATURES.enabled ||
    !MONTHLY_BUDGET_FEATURES.editing
  ) {
    throw new Error("BUDGET_EDITING_DISABLED");
  }
}

function safeError(message?: string) {
  const allowed = [
    "AUTH_REQUIRED",
    "BOOK_ACCESS_DENIED",
    "BUDGET_CHANGED",
    "INVALID_BUDGET",
    "INVALID_CATEGORY",
    "BUDGET_DATA_LIMIT",
  ];

  return new Error(
    message && allowed.includes(message)
      ? message
      : "BUDGET_OPERATION_FAILED"
  );
}

export async function saveMonthlyBudget(
  input: SaveMonthlyBudgetInput
): Promise<MonthlyBudget> {
  requireEditing();

  const prepared = prepareBudgetSave(input);
  const supabase = createClient();

  const { data, error } = await supabase.rpc(
    "save_monthly_budget",
    {
      p_book_id: prepared.bookId,
      p_budget_month: prepared.month,
      p_budget_scope: prepared.scope,
      p_category: prepared.category,
      p_amount: prepared.amount,
      p_expected_updated_at: prepared.expectedUpdatedAt,
    }
  );

  if (error || !data) {
    throw safeError(error?.message);
  }

  const budget = normalizeMonthlyBudget(
    data,
    prepared.bookId,
    prepared.month
  );

  if (
    budget.scope !== prepared.scope ||
    budget.category !== prepared.category ||
    budget.amountCents !== toFinancialCents(prepared.amount)
  ) {
    throw new Error("INVALID_BUDGET_RESPONSE");
  }

  return budget;
}

export async function removeMonthlyBudget(
  bookId: string,
  budgetId: string,
  expectedUpdatedAt: string
): Promise<void> {
  requireEditing();

  bookId = validateBudgetBookId(bookId);
  budgetId = validateBudgetBookId(budgetId);

  if (!isFinancialTimestamp(expectedUpdatedAt)) {
    throw new Error("INVALID_BUDGET_VERSION");
  }

  const supabase = createClient();

  const { data, error } = await supabase.rpc(
    "remove_monthly_budget",
    {
      p_book_id: bookId,
      p_budget_id: budgetId,
      p_expected_updated_at: expectedUpdatedAt,
    }
  );

  if (error || data !== true) {
    throw safeError(error?.message);
  }
}
