import type {
  BillingLimit,
  BillingSnapshot,
} from "./types";

export function calculateRemaining(
  limit: BillingLimit,
  used: number
): BillingLimit {
  if (
    !Number.isSafeInteger(used) ||
    used < 0 ||
    (
      limit !== null &&
      (
        !Number.isSafeInteger(limit) ||
        limit < 0
      )
    )
  ) {
    throw new Error("INVALID_BILLING_USAGE");
  }

  return limit === null
    ? null
    : Math.max(0, limit - used);
}

export function getBookEntitlement(
  snapshot: BillingSnapshot,
  type: string
) {
  let limit: BillingLimit;
  let used: number;

  switch (type) {
    case "personal":
      limit = snapshot.personalLimit;
      used = snapshot.personalUsage;
      break;

    case "family":
      limit = snapshot.familyLimit;
      used = snapshot.familyUsage;
      break;

    case "restaurant":
    case "business":
      limit = snapshot.commercialLimit;
      used = snapshot.commercialUsage;
      break;

    default:
      throw new Error("INVALID_BOOK_TYPE");
  }

  const remaining = calculateRemaining(
    limit,
    used
  );

  return {
    limit,
    used,
    remaining,
    overLimit: limit !== null && used > limit,
    canCreate:
      !snapshot.enforcementEnabled ||
      remaining === null ||
      remaining > 0,
  };
}
