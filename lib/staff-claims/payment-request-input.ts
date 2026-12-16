import {
  requireClaimObject,
  requireClaimUuid,
  requireClaimText,
} from "./api-validation";

import { requireClaimTimestamp } from "./api-timestamp";

import {
  prepareClaimPayment,
  CLAIM_PAYMENT_METHODS,
  type ClaimPaymentMethod,
} from "./payment-validation";

export function prepareClaimPaymentRequest(value: unknown) {
  const row = requireClaimObject(value, [
    "companyId",
    "claimId",
    "requestId",
    "amount",
    "paymentDate",
    "method",
    "reference",
    "notes",
    "expectedUpdatedAt",
  ]);

  if (
    typeof row.method !== "string" ||
    !CLAIM_PAYMENT_METHODS.includes(row.method as ClaimPaymentMethod) ||
    typeof row.reference !== "string" ||
    typeof row.notes !== "string" ||
    row.reference.length > 150 ||
    row.notes.length > 2000 ||
    row.reference.includes("\u0000") ||
    row.notes.includes("\u0000")
  ) {
    throw new Error("INVALID_REQUEST");
  }

  return prepareClaimPayment({
    companyId: requireClaimUuid(row.companyId),
    claimId: requireClaimUuid(row.claimId),
    requestId: requireClaimUuid(row.requestId),
    amount: requireClaimText(row.amount, 12),
    paymentDate: requireClaimText(row.paymentDate, 10),
    method: row.method as ClaimPaymentMethod,
    reference: row.reference,
    notes: row.notes,
    expectedUpdatedAt: requireClaimTimestamp(row.expectedUpdatedAt),
  });
}
