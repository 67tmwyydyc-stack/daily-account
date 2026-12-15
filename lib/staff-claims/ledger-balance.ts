import {
  MAX_STAFF_CLAIM_CENTS,
} from "./config";

export type ClaimPostingStatus =
  | "not_paid"
  | "unposted"
  | "partially_posted"
  | "posted";

export function calculateClaimPostingBalance(
  paidCents: number,
  postedCents: number
) {
  if (
    !Number.isSafeInteger(paidCents) ||
    !Number.isSafeInteger(postedCents) ||
    paidCents < 0 ||
    paidCents > MAX_STAFF_CLAIM_CENTS ||
    postedCents < 0 ||
    postedCents > paidCents
  ) {
    throw new Error("INVALID_CLAIM_POSTING_BALANCE");
  }

  const unpostedCents =
    paidCents - postedCents;

  const status: ClaimPostingStatus =
    paidCents === 0
      ? "not_paid"
      : postedCents === 0
        ? "unposted"
        : unpostedCents === 0
          ? "posted"
          : "partially_posted";

  return {
    paidCents,
    postedCents,
    unpostedCents,
    status,
  };
}
