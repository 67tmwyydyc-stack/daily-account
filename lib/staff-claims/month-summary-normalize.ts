export type ClaimMonthSummary = {
  month: string;
  claimCount: number;
  requestedCents: number;
  approvedCents: number;
  paidCents: number;
  outstandingCents: number;
  submittedCount: number;
  informationRequiredCount: number;
  approvedCount: number;
  rejectedCount: number;
};

function requireNonNegativeInteger(
  value: unknown
): number {
  if (
    typeof value !== "number" ||
    !Number.isSafeInteger(value) ||
    value < 0
  ) {
    throw new Error("INVALID_MONTHLY_SUMMARY");
  }

  return value;
}

export function normalizeClaimMonthSummary(
  value: unknown,
  expectedMonth: string,
  expectedCompanyId?: string
): ClaimMonthSummary {
  if (
    !value ||
    typeof value !== "object" ||
    Array.isArray(value)
  ) {
    throw new Error("INVALID_MONTHLY_SUMMARY");
  }

  const row = value as Record<string, unknown>;

  if (
    !/^\d{4}-(0[1-9]|1[0-2])-01$/.test(expectedMonth) ||
    row.month !== expectedMonth
  ) {
    throw new Error("CLAIM_MONTH_MISMATCH");
  }

  if (
    expectedCompanyId !== undefined &&
    row.company_id !== expectedCompanyId
  ) {
    throw new Error("CLAIM_COMPANY_MISMATCH");
  }

  const result: ClaimMonthSummary = {
    month: expectedMonth,
    claimCount: requireNonNegativeInteger(row.claim_count),
    requestedCents: requireNonNegativeInteger(row.requested_cents),
    approvedCents: requireNonNegativeInteger(row.approved_cents),
    paidCents: requireNonNegativeInteger(row.paid_cents),
    outstandingCents: requireNonNegativeInteger(row.outstanding_cents),
    submittedCount: requireNonNegativeInteger(row.submitted_count),
    informationRequiredCount: requireNonNegativeInteger(
      row.information_required_count
    ),
    approvedCount: requireNonNegativeInteger(row.approved_count),
    rejectedCount: requireNonNegativeInteger(row.rejected_count),
  };

  if (
    result.approvedCents > result.requestedCents ||
    result.paidCents > result.approvedCents ||
    result.outstandingCents !==
      result.approvedCents - result.paidCents ||
    result.claimCount !==
      result.submittedCount +
      result.informationRequiredCount +
      result.approvedCount +
      result.rejectedCount
  ) {
    throw new Error("CLAIM_SUMMARY_INCONSISTENT");
  }

  return result;
}
