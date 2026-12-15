import type {
  ClaimApprovalStatus,
  ClaimMembershipStatus,
} from "./types";

export function canManageOwnClaimReceipts(
  actor: {
    userId: string;
    companyId: string;
    membershipStatus: ClaimMembershipStatus;
  },
  claim: {
    employeeId: string;
    companyId: string;
    approvalStatus: ClaimApprovalStatus;
  }
): boolean {
  return (
    actor.membershipStatus === "active" &&
    actor.companyId === claim.companyId &&
    actor.userId === claim.employeeId &&
    (
      claim.approvalStatus === "draft" ||
      claim.approvalStatus === "information_required"
    )
  );
}
