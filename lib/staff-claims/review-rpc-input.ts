import {
  prepareClaimReviewBatch,
  type ClaimReviewInput,
} from "./review-validation";

export function prepareClaimReviewRpc(
  companyId: string,
  decisions: ClaimReviewInput[]
) {
  const batch = prepareClaimReviewBatch(
    companyId,
    decisions
  );

  return {
    p_company_id: batch.companyId,
    p_items: batch.items.map(item => ({
      claim_id: item.claimId,
      approved_cents: item.approvedCents,
      reason: item.reason,
      expected_updated_at: item.expectedUpdatedAt,
    })),
  };
}
