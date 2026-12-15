import {
  MAX_STAFF_CLAIM_CENTS,
} from "./config";

import type {
  ClaimPaymentStatus,
} from "./types";

export function calculateClaimAmounts(input: {
  requestedCents: number;
  approvedCents: number;
  paidCents: number;
}) {
  const {
    requestedCents,
    approvedCents,
    paidCents,
  } = input;

  if (
    !Number.isSafeInteger(requestedCents) ||
    !Number.isSafeInteger(approvedCents) ||
    !Number.isSafeInteger(paidCents) ||
    requestedCents <= 0 ||
    requestedCents > MAX_STAFF_CLAIM_CENTS ||
    approvedCents < 0 ||
    approvedCents > requestedCents ||
    paidCents < 0 ||
    paidCents > approvedCents
  ) {
    throw new Error("INVALID_CLAIM_AMOUNTS");
  }

  const outstandingCents =
    approvedCents - paidCents;

  let paymentStatus: ClaimPaymentStatus;

  if (approvedCents === 0) {
    paymentStatus = "not_payable";
  } else if (paidCents === 0) {
    paymentStatus = "unpaid";
  } else if (outstandingCents === 0) {
    paymentStatus = "paid";
  } else {
    paymentStatus = "partially_paid";
  }

  return {
    requestedCents,
    approvedCents,
    paidCents,
    unapprovedCents:
      requestedCents - approvedCents,
    outstandingCents,
    paymentStatus,
  };
}
