import type {
  ClaimCompanyRole,
  ClaimMembershipStatus,
} from "./types";

type ClaimActor = {
  userId: string;
  companyId: string;
  role: ClaimCompanyRole;
  membershipStatus: ClaimMembershipStatus;
};

type ClaimTarget = {
  companyId: string;
  employeeId: string;
};

export function canViewClaim(
  actor: ClaimActor,
  claim: ClaimTarget
): boolean {
  if (
    actor.membershipStatus !== "active" ||
    actor.companyId !== claim.companyId
  ) {
    return false;
  }

  return (
    actor.role === "owner" ||
    actor.role === "approver" ||
    (
      actor.role === "employee" &&
      actor.userId === claim.employeeId
    )
  );
}

export function canReviewClaim(
  actor: ClaimActor,
  claim: ClaimTarget
): boolean {
  return (
    actor.membershipStatus === "active" &&
    actor.companyId === claim.companyId &&
    actor.userId !== claim.employeeId &&
    (
      actor.role === "owner" ||
      actor.role === "approver"
    )
  );
}
