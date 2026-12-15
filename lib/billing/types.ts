import type { BillingPlanCode } from "./config";

export type BillingLimit = number | null;

export interface BillingSnapshot {
  plan: BillingPlanCode;
  currency: "MYR";
  enforcementEnabled: boolean;
  internal: boolean;
  personalLimit: BillingLimit;
  familyLimit: BillingLimit;
  commercialLimit: BillingLimit;
  personalUsage: number;
  familyUsage: number;
  commercialUsage: number;
  storageLimit: number;
  claimCompanyLimit: BillingLimit;
  claimEmployeeLimit: BillingLimit;
}
