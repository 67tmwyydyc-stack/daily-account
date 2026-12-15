import {
  BILLING_FEATURES,
} from "./config";

import type {
  BillingProvider,
} from "./purchase-types";

export function isPurchaseProviderEnabled(
  provider: BillingProvider
): boolean {
  if (!BILLING_FEATURES.checkout) {
    return false;
  }

  switch (provider) {
    case "apple":
      return BILLING_FEATURES.applePurchases;

    case "google":
      return BILLING_FEATURES.googlePurchases;

    case "web":
      return BILLING_FEATURES.webPurchases;

    default:
      return false;
  }
}
