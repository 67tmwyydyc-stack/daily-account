import {
  requireClaimObject,
  requireClaimUuid,
  requireClaimText,
} from "./api-validation";

import {
  requireClaimTimestamp,
} from "./api-timestamp";

import {
  MAX_STAFF_CLAIM_CENTS,
} from "./config";

export function prepareClaimInformationRequest(
  value: unknown
) {
  const row = requireClaimObject(value, [
    "companyId",
    "claimId",
    "reason",
    "expectedUpdatedAt",
  ]);

  return {
    p_company_id: requireClaimUuid(row.companyId),
    p_claim_id: requireClaimUuid(row.claimId),
    p_reason: requireClaimText(row.reason, 2000),
    p_expected_updated_at:
      requireClaimTimestamp(row.expectedUpdatedAt),
  };
}

export function prepareSingleClaimReviewRequest(
  value: unknown
) {
  const row = requireClaimObject(value, [
    "companyId",
    "claimId",
    "approvedCents",
    "reason",
    "expectedUpdatedAt",
  ]);

  const approved = row.approvedCents;

  if (
    typeof approved !== "number" ||
    !Number.isSafeInteger(approved) ||
    approved < 0 ||
    approved > MAX_STAFF_CLAIM_CENTS
  ) {
    throw new Error("INVALID_REVIEW_AMOUNT");
  }

  if (
    typeof row.reason !== "string" ||
    row.reason.length > 2000 ||
    row.reason.includes("\u0000")
  ) {
    throw new Error("INVALID_REVIEW_REASON");
  }

  return {
    p_company_id: requireClaimUuid(row.companyId),
    p_claim_id: requireClaimUuid(row.claimId),
    p_approved_cents: approved,
    p_reason: row.reason.trim() || null,
    p_expected_updated_at:
      requireClaimTimestamp(row.expectedUpdatedAt),
  };
}
