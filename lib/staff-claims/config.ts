import { WEB_FEATURES } from "@/lib/release/web-features";

export const STAFF_CLAIM_FEATURES = {
  employeePortal: WEB_FEATURES.employeeClaims,
  companyPortal: WEB_FEATURES.companyClaims,
  companyCreation: WEB_FEATURES.companyClaims && process.env.NEXT_PUBLIC_CLAIM_COMPANY_CREATION === "true",
  invitations: (WEB_FEATURES.companyClaims || WEB_FEATURES.employeeClaims) && process.env.NEXT_PUBLIC_CLAIM_INVITATIONS === "true",
  submissions: WEB_FEATURES.employeeClaims && process.env.NEXT_PUBLIC_CLAIM_SUBMISSIONS === "true",
  approvals: WEB_FEATURES.companyClaims && process.env.NEXT_PUBLIC_CLAIM_APPROVALS === "true",
  attachments: (WEB_FEATURES.employeeClaims || WEB_FEATURES.companyClaims) && process.env.NEXT_PUBLIC_CLAIM_ATTACHMENTS === "true",
  payments: WEB_FEATURES.companyClaims && process.env.NEXT_PUBLIC_CLAIM_PAYMENTS === "true",
  ledgerIntegration: false,
  notifications: false,
} as const;

export const STAFF_CLAIM_CURRENCY = "MYR";

export const STAFF_CLAIM_TIME_ZONE =
  "Asia/Kuala_Lumpur";

export const MAX_STAFF_CLAIM_CENTS =
  99999999999;
