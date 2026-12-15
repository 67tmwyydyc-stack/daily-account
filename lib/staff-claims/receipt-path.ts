import {
  validateBudgetBookId,
} from "@/lib/monthly-budgets/validation";

export function buildClaimReceiptPath(input: {
  companyId: string;
  claimId: string;
  attachmentId: string;
}) {
  return [
    validateBudgetBookId(input.companyId),
    validateBudgetBookId(input.claimId),
    validateBudgetBookId(input.attachmentId),
  ].join("/");
}
