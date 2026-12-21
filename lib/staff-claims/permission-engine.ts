import { isFinancialTimestamp } from "../finance/timestamp";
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
  submittedAt?: string | null;
};

export function canViewClaim(
  actor: ClaimActor,
  claim: ClaimTarget
): boolean {
  if (actor.companyId !== claim.companyId) {
    return false;
  }

  const submitted =
    typeof claim.submittedAt === "string" &&
    isFinancialTimestamp(claim.submittedAt);

  if (actor.userId === claim.employeeId) {
    return (
      actor.membershipStatus === "active" ||
      submitted
    );
  }

  return (
    actor.membershipStatus === "active" &&
    submitted &&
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
    canViewClaim(actor, claim) &&
    actor.userId !== claim.employeeId &&
    claim.approvalStatus === "submitted" &&
    (
      actor.role === "owner" ||
      actor.role === "approver"
    )
  );
}
