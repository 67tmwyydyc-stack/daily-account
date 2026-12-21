import { isFinancialTimestamp } from "../finance/timestamp";
import {
  validateBudgetBookId,
} from "@/lib/monthly-budgets/validation";

import {
  MAX_STAFF_CLAIM_CENTS,
} from "./config";

export type ClaimReviewInput = {
  claimId: string;
  approvedCents: number;
  reason: string;
  expectedUpdatedAt: string;
};

export function prepareClaimReviewBatch(
  companyId: string,
  decisions: ClaimReviewInput[]
) {
  const safeCompanyId =
    validateBudgetBookId(companyId);

  if (
    !Array.isArray(decisions) ||
    decisions.length < 1 ||
    decisions.length > 50
  ) {
    throw new Error("INVALID_REVIEW_BATCH");
  }

  const seen = new Set<string>();

  const items = decisions.map(item => {
    const claimId =
      validateBudgetBookId(item.claimId);

    if (seen.has(claimId)) {
      throw new Error("DUPLICATE_REVIEW");
    }

    seen.add(claimId);

    if (
      !Number.isSafeInteger(item.approvedCents) ||
      item.approvedCents < 0 ||
      item.approvedCents > MAX_STAFF_CLAIM_CENTS
    ) {
      throw new Error("INVALID_APPROVED_AMOUNT");
    }

    const reason = item.reason.trim();

    if (
      reason.includes("\0") || reason.length > 2000 ||
      (item.approvedCents === 0 && !reason)
    ) {
      throw new Error("INVALID_REVIEW_REASON");
    }

    if (
      !isFinancialTimestamp(item.expectedUpdatedAt)
    ) {
      throw new Error("INVALID_REVIEW_VERSION");
    }

    return {
      claimId,
      approvedCents: item.approvedCents,
      reason,
      expectedUpdatedAt: item.expectedUpdatedAt,
    };
  });

  return {
    companyId: safeCompanyId,
    items,
  };
}
