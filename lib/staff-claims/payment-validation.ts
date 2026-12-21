import { requireClaimTimestamp } from "./api-timestamp";
import { MAX_STAFF_CLAIM_CENTS } from "./config";
import {
  validateBudgetBookId,
} from "@/lib/monthly-budgets/validation";

import {
  toFinancialCents,
} from "@/lib/financial-calendar/money";

import {
  getMalaysiaToday,
} from "@/lib/financial-calendar/date-utils";

export const CLAIM_PAYMENT_METHODS = [
  "cash",
  "bank_transfer",
  "ewallet",
  "other",
] as const;

export type ClaimPaymentMethod =
  typeof CLAIM_PAYMENT_METHODS[number];

export type ClaimPaymentInput = {
  companyId: string;
  claimId: string;
  requestId: string;
  amount: string;
  paymentDate: string;
  method: ClaimPaymentMethod;
  reference: string;
  notes: string;
  expectedUpdatedAt: string;
};

export function prepareClaimPayment(
  input: ClaimPaymentInput
) {
  const companyId =
    validateBudgetBookId(input.companyId);

  const claimId =
    validateBudgetBookId(input.claimId);

  const requestId =
    validateBudgetBookId(input.requestId);

  if (!/^\d{1,9}(\.\d{1,2})?$/.test(input.amount)) {
    throw new Error("INVALID_PAYMENT_AMOUNT");
  }

  const amountCents =
    toFinancialCents(input.amount);

  if (
    !Number.isSafeInteger(amountCents) ||
    amountCents <= 0 ||
    amountCents > MAX_STAFF_CLAIM_CENTS
  ) {
    throw new Error("INVALID_PAYMENT_AMOUNT");
  }

  const date = new Date(
    `${input.paymentDate}T00:00:00.000Z`
  );

  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(input.paymentDate) ||
    !Number.isFinite(date.getTime()) ||
    date.toISOString().slice(0, 10) !== input.paymentDate ||
    input.paymentDate < "1900-01-01" ||
    input.paymentDate > getMalaysiaToday()
  ) {
    throw new Error("INVALID_PAYMENT_DATE");
  }

  if (!CLAIM_PAYMENT_METHODS.includes(input.method)) {
    throw new Error("INVALID_PAYMENT_METHOD");
  }

  const reference = input.reference.trim();
  const notes = input.notes.trim();

  if (
    reference.length > 150 ||
    notes.length > 2000 ||
    reference.includes("\0") || notes.includes("\0")
  ) {
    throw new Error("INVALID_PAYMENT_DETAILS");
  }

  return {
    p_company_id: companyId,
    p_claim_id: claimId,
    p_request_id: requestId,
    p_amount_cents: amountCents,
    p_payment_date: input.paymentDate,
    p_payment_method: input.method,
    p_reference: reference || null,
    p_notes: notes || null,
    p_expected_updated_at: requireClaimTimestamp(input.expectedUpdatedAt),
  };
}

export function previewClaimPayment(amount: string, outstandingCents: number) {
  if (!Number.isSafeInteger(outstandingCents) || outstandingCents < 1 ||
      outstandingCents > MAX_STAFF_CLAIM_CENTS || !/^\d{1,9}(\.\d{1,2})?$/.test(amount)) {
    return { error: "format" } as const;
  }
  const cents = toFinancialCents(amount);
  if (cents <= 0) return { error: "format" } as const;
  if (cents > outstandingCents) return { error: "exceeds" } as const;
  return { error: null, remainingCents: outstandingCents - cents } as const;
}
