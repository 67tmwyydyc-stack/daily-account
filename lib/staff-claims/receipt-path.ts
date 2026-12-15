import {
  validateBudgetBookId,
} from "@/lib/monthly-budgets/validation";

export function buildClaimReceiptPath(input: {
  companyId: string;
  employeeId: string;
  claimId: string;
  attachmentId: string;
}) {
  return [
    validateBudgetBookId(input.companyId),
    validateBudgetBookId(input.employeeId),
    validateBudgetBookId(input.claimId),
    validateBudgetBookId(input.attachmentId),
  ].join("/");
}
