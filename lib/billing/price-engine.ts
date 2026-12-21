import {
  BILLING_PLANS,
  type BillingPlanCode,
  type BillingCycle,
} from "./config";

export function formatBillingMoney(
  cents: number
): string {
  if (
    !Number.isSafeInteger(cents) ||
    cents < 0
  ) {
    throw new Error("INVALID_BILLING_AMOUNT");
  }

  return `RM ${(cents / 100).toFixed(2)}`;
}

export function getBillingPrice(
  plan: BillingPlanCode,
  cycle: BillingCycle
) {
  if (
    typeof plan !== "string" ||
    !Object.prototype.hasOwnProperty.call(
      BILLING_PLANS,
      plan
    ) ||
    (cycle !== "monthly" && cycle !== "annual")
  ) {
    throw new Error("INVALID_BILLING_PLAN");
  }

  const item = BILLING_PLANS[plan];

  const fullYearCents = item.monthlyCents * 12;

  const savingsCents = Math.max(
    0,
    fullYearCents - item.annualCents
  );

  return {
    priceCents:
      cycle === "annual"
        ? item.annualCents
        : item.monthlyCents,

    savingsCents,

    savingsPercentage:
      fullYearCents > 0
        ? Math.round(
            savingsCents / fullYearCents * 100
          )
        : 0,
  };
}
