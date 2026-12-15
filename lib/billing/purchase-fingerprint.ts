import "server-only";

import { createHash } from "node:crypto";

import {
  validatePurchaseToken,
} from "./purchase-validation";

export function fingerprintPurchaseToken(
  input: unknown
): string {
  const token = validatePurchaseToken(input);

  return createHash("sha256")
    .update(token, "utf8")
    .digest("hex");
}
