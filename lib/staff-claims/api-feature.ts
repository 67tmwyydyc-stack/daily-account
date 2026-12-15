import "server-only";

import {
  STAFF_CLAIM_FEATURES,
} from "./config";

export type ClaimFeature =
  keyof typeof STAFF_CLAIM_FEATURES;

export function requireClaimFeature(
  feature: ClaimFeature
) {
  if (!STAFF_CLAIM_FEATURES[feature]) {
    throw new Error("CLAIM_FEATURE_DISABLED");
  }
}
