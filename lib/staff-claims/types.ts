export type ClaimCompanyRole =
  | "owner"
  | "approver"
  | "employee";

export type ClaimMembershipStatus =
  | "active"
  | "revoked";

export type ClaimApprovalStatus =
  | "draft"
  | "submitted"
  | "information_required"
  | "approved"
  | "partially_approved"
  | "rejected"
  | "withdrawn";

export type ClaimPaymentStatus =
  | "not_payable"
  | "unpaid"
  | "partially_paid"
  | "paid";

export type ClaimLedgerStatus =
  | "not_linked"
  | "deferred"
  | "scheduled"
  | "partially_posted"
  | "posted";

export type ClaimCompany = {
  id: string;
  name: string;
  ownerId: string;
  archived: boolean;
  createdAt: string;
  updatedAt: string;
};

export type StaffClaim = {
  id: string;
  companyId: string;
  employeeId: string;
  expenseDate: string;
  category: string;
  purpose: string;
  requestedCents: number;
  approvedCents: number;
  paidCents: number;
  approvalStatus: ClaimApprovalStatus;
  paymentStatus: ClaimPaymentStatus;
  ledgerStatus: ClaimLedgerStatus;
  createdAt: string;
  updatedAt: string;
};
