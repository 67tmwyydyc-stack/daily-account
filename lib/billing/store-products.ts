import type {
  BillingPlanCode,
  BillingCycle,
} from "./config";

export const PROPOSED_STORE_PRODUCTS = {
  plusMonthly: "daily_account_plus_monthly",
  plusAnnual: "daily_account_plus_annual",
  businessMonthly: "daily_account_business_monthly",
  businessAnnual: "daily_account_business_annual",
} as const;

export function getProposedStoreProduct(
  plan: BillingPlanCode,
  cycle: BillingCycle
): string {
  if (cycle !== "monthly" && cycle !== "annual") {
    throw new Error("INVALID_BILLING_CYCLE");
  }

  if (plan === "plus") {
    return cycle === "monthly"
      ? PROPOSED_STORE_PRODUCTS.plusMonthly
      : PROPOSED_STORE_PRODUCTS.plusAnnual;
  }

  if (plan === "business") {
    return cycle === "monthly"
      ? PROPOSED_STORE_PRODUCTS.businessMonthly
      : PROPOSED_STORE_PRODUCTS.businessAnnual;
  }

  throw new Error("INVALID_STORE_PLAN");
}
