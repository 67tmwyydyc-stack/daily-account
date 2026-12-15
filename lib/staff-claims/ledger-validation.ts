import {
  validateBudgetBookId,
} from "@/lib/monthly-budgets/validation";

export type ClaimPostingInput = {
  companyId: string;
  claimId: string;
  paymentId: string;
  bookId: string;
  fundAccountId: string;
};

export function prepareClaimPosting(
  input: ClaimPostingInput
) {
  return {
    p_company_id:
      validateBudgetBookId(input.companyId),
    p_claim_id:
      validateBudgetBookId(input.claimId),
    p_payment_id:
      validateBudgetBookId(input.paymentId),
    p_book_id:
      validateBudgetBookId(input.bookId),
    p_fund_account_id:
      validateBudgetBookId(input.fundAccountId),
  };
}

export function prepareClaimBookLink(
  companyId: string,
  bookId: string
) {
  return {
    p_company_id: validateBudgetBookId(companyId),
    p_book_id: validateBudgetBookId(bookId),
  };
}
