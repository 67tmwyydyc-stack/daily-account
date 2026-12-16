import type { ClaimCompanyListItem } from "./company-list-normalize";
import type { ClaimListItem } from "./claim-list-normalize";
import { calculateClaimAmounts } from "./amount-engine";
import { requireClaimUuid, requireClaimText } from "./api-validation";
import { requireClaimTimestamp } from "./api-timestamp";

function uniqueIds(items: { id: string }[]) {
  if (new Set(items.map(x => x.id)).size !== items.length) {
    throw new Error("DUPLICATE_RECORD");
  }
}

export function readCompanies(value: unknown): ClaimCompanyListItem[] {
  if (!Array.isArray(value) || value.length > 1000) {
    throw new Error("INVALID_COMPANIES");
  }

  const items = value.map(row => {
    if (
      !row ||
      row.currency !== "MYR" ||
      !["owner", "approver", "employee"].includes(row.role)
    ) {
      throw new Error("INVALID_COMPANY");
    }

    return {
      id: requireClaimUuid(row.id),
      name: requireClaimText(row.name, 100),
      currency: "MYR",
      role: row.role,
      createdAt: requireClaimTimestamp(row.createdAt),
    } as ClaimCompanyListItem;
  });

  uniqueIds(items);
  return items;
}

export function readClaims(
  value: unknown,
  companyId?: string,
  employeeId?: string
): ClaimListItem[] {
  if (!Array.isArray(value) || value.length > 100) {
    throw new Error("INVALID_CLAIMS");
  }

  const items = value.map(row => {
    if (!row || typeof row !== "object") {
      throw new Error("INVALID_CLAIM");
    }

    const id = requireClaimUuid(row.id);
    const company = requireClaimUuid(row.companyId);
    const employee = requireClaimUuid(row.employeeId);

    if (
      (companyId && company !== companyId) ||
      (employeeId && employee !== employeeId)
    ) {
      throw new Error("CLAIM_SCOPE_MISMATCH");
    }

    const amounts = calculateClaimAmounts({
      requestedCents: row.requestedCents,
      approvedCents: row.approvedCents,
      paidCents: row.paidCents,
    });

    if (
      ![
        "draft", "submitted", "information_required",
        "approved", "partially_approved",
        "rejected", "withdrawn",
      ].includes(row.approvalStatus) ||
      row.paymentStatus !== amounts.paymentStatus
    ) {
      throw new Error("INVALID_CLAIM_STATUS");
    }

    if (
      (row.approvalStatus === "approved" &&
        amounts.approvedCents !== amounts.requestedCents) ||
      (row.approvalStatus === "partially_approved" &&
        (amounts.approvedCents <= 0 ||
         amounts.approvedCents >= amounts.requestedCents)) ||
      (!["approved", "partially_approved"].includes(row.approvalStatus) &&
        amounts.approvedCents !== 0)
    ) {
      throw new Error("INVALID_APPROVAL_AMOUNT");
    }

    if (![
      "not_linked",
      "deferred",
      "scheduled",
      "partially_posted",
      "posted",
    ].includes(row.ledgerStatus)) {
      throw new Error("INVALID_CLIENT_LEDGER_STATUS");
    }

    const submittedAt = row.submittedAt === null
      ? null
      : requireClaimTimestamp(row.submittedAt);

    if (companyId && (row.approvalStatus === "draft" || !submittedAt)) {
      throw new Error("PRIVATE_DRAFT_EXPOSURE");
    }

    const expenseDate = requireClaimText(row.expenseDate, 10);
    const date = new Date(expenseDate + "T00:00:00Z");

    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(expenseDate) ||
      !Number.isFinite(date.getTime()) ||
      date.toISOString().slice(0, 10) !== expenseDate
    ) {
      throw new Error("INVALID_EXPENSE_DATE");
    }

    return {
      id,
      companyId: company,
      employeeId: employee,
      expenseDate,
      category: requireClaimText(row.category, 80),
      purpose: requireClaimText(row.purpose, 2000),
      requestedCents: amounts.requestedCents,
      approvedCents: amounts.approvedCents,
      paidCents: amounts.paidCents,
      approvalStatus: row.approvalStatus,
      paymentStatus: amounts.paymentStatus,
      ledgerStatus: row.ledgerStatus,
      createdAt: requireClaimTimestamp(row.createdAt),
      updatedAt: requireClaimTimestamp(row.updatedAt),
      submittedAt,
      decisionReason: row.decisionReason === null
        ? null
        : requireClaimText(row.decisionReason, 2000),
      companyName: row.companyName === undefined
        ? undefined
        : requireClaimText(row.companyName, 100),
    } as ClaimListItem;
  });

  uniqueIds(items);
  return items;
}
