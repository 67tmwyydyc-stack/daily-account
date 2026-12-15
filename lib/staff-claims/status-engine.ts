import type {
  ClaimApprovalStatus,
} from "./types";

const transitions: Record<
  ClaimApprovalStatus,
  readonly ClaimApprovalStatus[]
> = {
  draft: ["submitted", "withdrawn"],
  submitted: [
    "information_required",
    "approved",
    "partially_approved",
    "rejected",
    "withdrawn",
  ],
  information_required: [
    "submitted",
    "withdrawn",
    "rejected",
  ],
  approved: [],
  partially_approved: [],
  rejected: [],
  withdrawn: [],
};

export function canTransitionClaim(
  current: ClaimApprovalStatus,
  next: ClaimApprovalStatus
): boolean {
  return transitions[current]?.includes(next) ?? false;
}

export function getClaimDecisionStatus(
  requestedCents: number,
  approvedCents: number
): ClaimApprovalStatus {
  if (
    !Number.isSafeInteger(requestedCents) ||
    !Number.isSafeInteger(approvedCents) ||
    requestedCents <= 0 ||
    approvedCents < 0 ||
    approvedCents > requestedCents
  ) {
    throw new Error("INVALID_CLAIM_DECISION");
  }

  if (approvedCents === 0) {
    return "rejected";
  }

  if (approvedCents === requestedCents) {
    return "approved";
  }

  return "partially_approved";
}
