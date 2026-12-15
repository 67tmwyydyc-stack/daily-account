import type { StaffClaim } from "./types";

import {
  calculateClaimAmounts,
} from "./amount-engine";

export type MonthlyClaimSummary = {
  companyId: string;
  month: string;
  claimCount: number;
  pendingCount: number;
  requestedCents: number;
  approvedCents: number;
  paidCents: number;
  outstandingCents: number;
};

function addSafe(a: number, b: number) {
  const result = a + b;

  if (!Number.isSafeInteger(result)) {
    throw new Error("CLAIM_TOTAL_OVERFLOW");
  }

  return result;
}

export function summarizeMonthlyClaims(
  companyId: string,
  month: string,
  claims: StaffClaim[]
): MonthlyClaimSummary {
  if (
    !/^\d{4}-(0[1-9]|1[0-2])$/.test(month) ||
    claims.length > 10000
  ) {
    throw new Error("INVALID_CLAIM_SUMMARY");
  }

  const result: MonthlyClaimSummary = {
    companyId,
    month,
    claimCount: 0,
    pendingCount: 0,
    requestedCents: 0,
    approvedCents: 0,
    paidCents: 0,
    outstandingCents: 0,
  };

  const seen = new Set<string>();

  for (const claim of claims) {
    if (claim.companyId !== companyId) {
      throw new Error("CLAIM_COMPANY_MISMATCH");
    }

    if (seen.has(claim.id)) {
      throw new Error("DUPLICATE_CLAIM");
    }

    seen.add(claim.id);

    if (
      !claim.expenseDate.startsWith(`${month}-`) ||
      claim.approvalStatus === "draft" ||
      claim.approvalStatus === "withdrawn"
    ) continue;

    const amounts = calculateClaimAmounts(claim);

    if (amounts.paymentStatus !== claim.paymentStatus) {
      throw new Error("CLAIM_PAYMENT_STATUS_MISMATCH");
    }

    result.claimCount += 1;

    if (
      claim.approvalStatus === "submitted" ||
      claim.approvalStatus === "information_required"
    ) {
      result.pendingCount += 1;
    }

    result.requestedCents = addSafe(
      result.requestedCents,
      amounts.requestedCents
    );

    result.approvedCents = addSafe(
      result.approvedCents,
      amounts.approvedCents
    );

    result.paidCents = addSafe(
      result.paidCents,
      amounts.paidCents
    );

    result.outstandingCents = addSafe(
      result.outstandingCents,
      amounts.outstandingCents
    );
  }

  return result;
}
