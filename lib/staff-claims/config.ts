import { WEB_FEATURES } from "@/lib/release/web-features";

export const STAFF_CLAIM_FEATURES = {
  employeePortal: WEB_FEATURES.employeeClaims,
  companyPortal: WEB_FEATURES.companyClaims,
  companyCreation: false,
  invitations: false,
  submissions: false,
  approvals: false,
  attachments: false,
  payments: false,
  ledgerIntegration: false,
  notifications: false,
} as const;

export const STAFF_CLAIM_CURRENCY = "MYR";

export const STAFF_CLAIM_TIME_ZONE =
  "Asia/Kuala_Lumpur";

export const MAX_STAFF_CLAIM_CENTS =
  99999999999;
