import { parseFinancialDate, getMalaysiaToday } from "@/lib/financial-calendar/date-utils";
import { parseAmountToCents, isValidTransactionCategory } from "@/lib/transactions/config";
import type { BudgetScope } from "./types";

export function validateBudgetBookId(value: string): string {
  if (typeof value !== "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value)) {
    throw new Error("INVALID_BOOK_ID");
  }
  return value.toLowerCase();
}

export function validateBudgetMonth(value: string): string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-01$/.test(value)) {
    throw new Error("INVALID_BUDGET_MONTH");
  }

  parseFinancialDate(value);

  if (value < "1900-01-01" || value > "9998-12-01") {
    throw new Error("INVALID_BUDGET_MONTH");
  }

  return value;
}

export function getCurrentBudgetMonth(): string {
  return validateBudgetMonth(
    getMalaysiaToday().slice(0, 7) + "-01"
  );
}

export function validateBudgetCategory(
  scope: BudgetScope,
  category: string
): string {
  if (scope === "total" && category === "") {
    return "";
  }

  if (
    scope !== "category" || typeof category !== "string" ||
    !isValidTransactionCategory(category)
  ) {
    throw new Error("INVALID_BUDGET_CATEGORY");
  }

  return category.trim();
}

export function parseBudgetAmount(value: string): number {
  if (typeof value !== "string") throw new Error("INVALID_BUDGET_AMOUNT");
  const cents = parseAmountToCents(value);

  if (cents === null) {
    throw new Error("INVALID_BUDGET_AMOUNT");
  }

  return cents;
}
