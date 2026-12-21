import { requireClaimTimestamp } from "./api-timestamp";
import {
  validateBudgetBookId,
} from "@/lib/monthly-budgets/validation";

export type ClaimPaymentReversalInput = {
  companyId: string;
  claimId: string;
  paymentId: string;
  requestId: string;
  reason: string;
  expectedUpdatedAt: string;
};

export function prepareClaimPaymentReversal(
  input: ClaimPaymentReversalInput
) {
  const reason = input.reason.trim();

  if (
    reason.length < 1 ||
    reason.length > 2000 ||
    reason.includes("\0")
  ) {
    throw new Error("INVALID_PAYMENT_REVERSAL");
  }

  return {
    p_company_id: validateBudgetBookId(input.companyId),
    p_claim_id: validateBudgetBookId(input.claimId),
    p_payment_id: validateBudgetBookId(input.paymentId),
    p_request_id: validateBudgetBookId(input.requestId),
    p_reason: reason,
    p_expected_updated_at: requireClaimTimestamp(input.expectedUpdatedAt),
  };
}
