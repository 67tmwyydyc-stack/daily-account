import type {
  ClaimCompanyRole,
  ClaimMembershipStatus,
  ClaimApprovalStatus,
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
  approvalStatus: ClaimApprovalStatus;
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

  if (actor.userId === claim.employeeId) {
    return true;
  }

  return (
    claim.approvalStatus !== "draft" &&
    (
      actor.role === "owner" ||
      actor.role === "approver"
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
    claim.approvalStatus === "submitted" &&
    (
      actor.role === "owner" ||
      actor.role === "approver"
    )
  );
}
