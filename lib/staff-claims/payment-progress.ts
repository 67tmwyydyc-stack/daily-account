import type { ClaimPaymentStatus } from "./types";

export function calculateClaimPaymentProgress(
  approvedCents: number,
  paidCents: number
) {
  if (
    !Number.isSafeInteger(approvedCents) ||
    !Number.isSafeInteger(paidCents) ||
    approvedCents < 0 ||
    approvedCents > 99999999999 ||
    paidCents < 0 ||
    paidCents > approvedCents
  ) {
    throw new Error("INVALID_CLAIM_PAYMENT_BALANCE");
  }

  const outstandingCents =
    approvedCents - paidCents;

  const percentage =
    approvedCents === 0
      ? 0
      : Math.round(
          paidCents / approvedCents * 10000
        ) / 100;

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
