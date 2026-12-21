import { MAX_STAFF_CLAIM_CENTS } from "./config";
import type { ClaimPaymentStatus } from "./types";

export function calculateClaimPaymentProgress(
  approvedCents: number,
  paidCents: number
) {
  if (
    !Number.isSafeInteger(approvedCents) ||
    !Number.isSafeInteger(paidCents) ||
    approvedCents < 0 ||
    approvedCents > MAX_STAFF_CLAIM_CENTS ||
    paidCents < 0 ||
    paidCents > approvedCents
  ) {
    throw new Error("INVALID_CLAIM_PAYMENT_BALANCE");
  }

  const outstandingCents =
    approvedCents - paidCents;

  // Reserve both endpoints for exact balances, even after rounding.
  const percentage = paidCents === 0
    ? 0
    : outstandingCents === 0
      ? 100
      : Math.min(99.99, Math.max(0.01,
          Math.round(paidCents * 10000 / approvedCents) / 100
        ));

  const status: ClaimPaymentStatus =
    approvedCents === 0
      ? "not_payable"
      : paidCents === 0
        ? "unpaid"
        : outstandingCents === 0
          ? "paid"
          : "partially_paid";

  return {
    approvedCents,
    paidCents,
    outstandingCents,
    percentage,
    status,
  };
}
