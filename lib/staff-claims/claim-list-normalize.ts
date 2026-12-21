import { isFinancialTimestamp } from "../finance/timestamp";
import {
  requireClaimObject,
  requireClaimUuid,
  requireClaimText,
} from "./api-validation";

import {
  normalizeStaffClaim,
} from "./normalize";

import type { StaffClaim } from "./types";

export type ClaimListItem = StaffClaim & {
  companyName?: string;
  submittedAt: string | null;
  decisionReason: string | null;
};

export function normalizeClaimList(
  value: unknown,
  scope: {
    employeeId?: string;
    companyId?: string;
    limit: number;
    offset: number;
  }
): ClaimListItem[] {
  if (!scope.employeeId && !scope.companyId) {
    throw new Error("CLAIM_SCOPE_REQUIRED");
  }

  const result = requireClaimObject(value, [
    "items",
    "limit",
    "offset",
    "company_id",
  ]);

  if (
    !Array.isArray(result.items) ||
    result.items.length > scope.limit ||
    result.limit !== scope.limit ||
    result.offset !== scope.offset
  ) {
    throw new Error("INVALID_CLAIM_LIST");
  }

  if (
    scope.companyId &&
    requireClaimUuid(result.company_id) !==
      requireClaimUuid(scope.companyId)
  ) {
    throw new Error("CLAIM_SCOPE_MISMATCH");
  }

  const seen = new Set<string>();

  return result.items.map(item => {
    if (
      !item ||
      typeof item !== "object" ||
      Array.isArray(item)
    ) {
      throw new Error("INVALID_CLAIM_RECORD");
    }

    const row = item as Record<string, unknown>;

    const claim = normalizeStaffClaim(
      row,
      scope.companyId ??
        requireClaimUuid(row.company_id),
      scope.employeeId
    );

    if (seen.has(claim.id)) {
      throw new Error("DUPLICATE_CLAIM");
    }

    seen.add(claim.id);

    const submittedAt = row.submitted_at;

    if (
      submittedAt !== null &&
      (
        typeof submittedAt !== "string" ||
        !isFinancialTimestamp(submittedAt)
      )
    ) {
      throw new Error("INVALID_SUBMISSION_DATE");
    }

    if (
      scope.companyId &&
      (
        submittedAt === null ||
        claim.approvalStatus === "draft"
      )
    ) {
      throw new Error("PRIVATE_DRAFT_EXPOSURE");
    }

    return {
      ...claim,
      submittedAt,
      decisionReason:
        row.decision_reason === null
          ? null
          : requireClaimText(
              row.decision_reason, 2000
            ),
      companyName:
        row.company_name === undefined
          ? undefined
          : requireClaimText(
              row.company_name, 100
            ),
    };
  });
}
