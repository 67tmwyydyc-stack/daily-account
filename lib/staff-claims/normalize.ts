import { isFinancialTimestamp } from "../finance/timestamp";
import type {
  StaffClaim,
  ClaimApprovalStatus,
  ClaimPaymentStatus,
  ClaimLedgerStatus,
} from "./types";

import {
  validateBudgetBookId,
} from "@/lib/monthly-budgets/validation";

import {
  calculateClaimAmounts,
} from "./amount-engine";

const approvalStatuses: readonly ClaimApprovalStatus[] = [
  "draft",
  "submitted",
  "information_required",
  "approved",
  "partially_approved",
  "rejected",
  "withdrawn",
];

const ledgerStatuses: readonly ClaimLedgerStatus[] = [
  "not_linked",
  "deferred",
  "scheduled",
  "partially_posted",
  "posted",
];

function readText(value: unknown, max: number): string {
  if (
    typeof value !== "string" ||
    value.includes("\0") || value.trim().length === 0 ||
    value.length > max
  ) {
    throw new Error("INVALID_CLAIM_TEXT");
  }

  return value;
}

function readId(value: unknown): string {
  return validateBudgetBookId(readText(value, 36));
}

function readCents(value: unknown): number {
  if (
    typeof value !== "number" &&
    (
      typeof value !== "string" ||
      !/^\d{1,11}$/.test(value)
    )
  ) {
    throw new Error("INVALID_CLAIM_CENTS");
  }

  const cents = Number(value);

  if (!Number.isSafeInteger(cents) || cents < 0) {
    throw new Error("INVALID_CLAIM_CENTS");
  }

  return cents;
}

function readTimestamp(value: unknown): string {
  const result = readText(value, 80);

  if (!isFinancialTimestamp(result)) {
    throw new Error("INVALID_CLAIM_TIMESTAMP");
  }

  return result;
}

export function normalizeStaffClaim(
  value: unknown,
  expectedCompanyId: string,
  expectedEmployeeId?: string
): StaffClaim {
  if (
    !value ||
    typeof value !== "object" ||
    Array.isArray(value)
  ) {
    throw new Error("INVALID_CLAIM_RECORD");
  }

  const row = value as Record<string, unknown>;

  const companyId = readId(row.company_id);
  const employeeId = readId(row.employee_id);

  if (
    companyId !== validateBudgetBookId(expectedCompanyId) ||
    (
      expectedEmployeeId !== undefined &&
      employeeId !== validateBudgetBookId(expectedEmployeeId)
    )
  ) {
    throw new Error("CLAIM_SCOPE_MISMATCH");
  }

  const expenseDate = readText(row.expense_date, 10);

  const date = new Date(`${expenseDate}T00:00:00.000Z`);

  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(expenseDate) ||
    !Number.isFinite(date.getTime()) ||
    date.toISOString().slice(0, 10) !== expenseDate
  ) {
    throw new Error("INVALID_CLAIM_DATE");
  }

  const amounts = calculateClaimAmounts({
    requestedCents: readCents(row.requested_cents),
    approvedCents: readCents(row.approved_cents),
    paidCents: readCents(row.paid_cents),
  });

  const approvalStatus =
    row.approval_status as ClaimApprovalStatus;

  const paymentStatus =
    row.payment_status as ClaimPaymentStatus;

  const ledgerStatus =
    (row.ledger_status ?? "not_linked") as ClaimLedgerStatus;

  if (
    !approvalStatuses.includes(approvalStatus) ||
    !ledgerStatuses.includes(ledgerStatus) ||
    paymentStatus !== amounts.paymentStatus
  ) {
    throw new Error("INVALID_CLAIM_STATUS");
  }

  if (
    (
      approvalStatus === "approved" &&
      amounts.approvedCents !== amounts.requestedCents
    ) ||
    (
      approvalStatus === "partially_approved" &&
      (
        amounts.approvedCents <= 0 ||
        amounts.approvedCents >= amounts.requestedCents
      )
    ) ||
    (
      approvalStatus !== "approved" &&
      approvalStatus !== "partially_approved" &&
      amounts.approvedCents !== 0
    )
  ) {
    throw new Error("CLAIM_APPROVAL_AMOUNT_MISMATCH");
  }

  return {
    id: readId(row.id),
    companyId,
    employeeId,
    expenseDate,
    category: readText(row.category, 80),
    purpose: readText(row.purpose, 2000),
    requestedCents: amounts.requestedCents,
    approvedCents: amounts.approvedCents,
    paidCents: amounts.paidCents,
    approvalStatus,
    paymentStatus,
    ledgerStatus,
    createdAt: readTimestamp(row.created_at),
    updatedAt: readTimestamp(row.updated_at),
  };
}
