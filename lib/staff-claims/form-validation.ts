import {
  validateBudgetBookId,
} from "@/lib/monthly-budgets/validation";

import {
  toFinancialCents,
} from "@/lib/financial-calendar/money";

import {
  getMalaysiaToday,
} from "@/lib/financial-calendar/date-utils";

import {
  MAX_STAFF_CLAIM_CENTS,
} from "./config";

export type StaffClaimFormInput = {
  companyId: string;
  expenseDate: string;
  category: string;
  purpose: string;
  amount: string;
};

export function validateStaffClaimForm(
  input: StaffClaimFormInput
) {
  const companyId =
    validateBudgetBookId(input.companyId);

  const category = input.category.trim();
  const purpose = input.purpose.trim();

  if (
    category.length < 1 ||
    category.length > 80 ||
    purpose.length < 1 ||
    purpose.length > 2000
  ) {
    throw new Error("INVALID_CLAIM_CONTENT");
  }

  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(input.expenseDate)
  ) {
    throw new Error("INVALID_EXPENSE_DATE");
  }

  const date = new Date(
    `${input.expenseDate}T00:00:00.000Z`
  );

  if (
    !Number.isFinite(date.getTime()) ||
    date.toISOString().slice(0, 10) !==
      input.expenseDate ||
    input.expenseDate < "1900-01-01" ||
    input.expenseDate > getMalaysiaToday()
  ) {
    throw new Error("INVALID_EXPENSE_DATE");
  }

  if (!/^\d{1,9}(\.\d{1,2})?$/.test(input.amount)) {
    throw new Error("INVALID_CLAIM_AMOUNT");
  }

  const requestedCents =
    toFinancialCents(input.amount);

  if (
    requestedCents <= 0 ||
    requestedCents > MAX_STAFF_CLAIM_CENTS
  ) {
    throw new Error("INVALID_CLAIM_AMOUNT");
  }

  return {
    companyId,
    expenseDate: input.expenseDate,
    category,
    purpose,
    requestedCents,
  };
}
