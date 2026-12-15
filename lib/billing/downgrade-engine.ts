import type {
  BillingSnapshot,
} from "./types";

export function getBillingOverages(
  snapshot: BillingSnapshot
) {
  const personal =
    snapshot.personalLimit !== null &&
    snapshot.personalUsage >
      snapshot.personalLimit;

  const family =
    snapshot.familyLimit !== null &&
    snapshot.familyUsage >
      snapshot.familyLimit;

  const commercial =
    snapshot.commercialLimit !== null &&
    snapshot.commercialUsage >
      snapshot.commercialLimit;

  return {
    personal,
    family,
    commercial,
    hasOverages:
      personal || family || commercial,
  };
}
