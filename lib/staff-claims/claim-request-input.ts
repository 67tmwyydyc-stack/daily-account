import {
  requireClaimObject,
  requireClaimUuid,
  requireClaimText,
} from "./api-validation";

import {
  requireClaimTimestamp,
} from "./api-timestamp";

import {
  validateStaffClaimForm,
} from "./form-validation";

const formKeys = [
  "companyId",
  "claimId",
  "expenseDate",
  "category",
  "purpose",
  "amount",
] as const;

function prepareForm(
  value: unknown,
  editing: boolean
) {
  const row = requireClaimObject(
    value,
    editing
      ? [...formKeys, "expectedUpdatedAt"]
      : formKeys
  );

  const form = validateStaffClaimForm({
    companyId: requireClaimUuid(row.companyId),
    expenseDate: requireClaimText(row.expenseDate, 10),
    category: requireClaimText(row.category, 80),
    purpose: requireClaimText(row.purpose, 2000),
    amount: requireClaimText(row.amount, 12),
  });

  return {
    row,
    args: {
      p_company_id: form.companyId,
      p_claim_id: requireClaimUuid(row.claimId),
      p_expense_date: form.expenseDate,
      p_category: form.category,
      p_purpose: form.purpose,
      p_requested_cents: form.requestedCents,
    },
  };
}

export function prepareCreateClaimRequest(
  value: unknown
) {
  return prepareForm(value, false).args;
}

export function prepareUpdateClaimRequest(
  value: unknown
) {
  const { row, args } = prepareForm(value, true);

  return {
    ...args,
    p_expected_updated_at:
      requireClaimTimestamp(row.expectedUpdatedAt),
  };
}

export function prepareClaimTransitionRequest(
  value: unknown
) {
  const row = requireClaimObject(value, [
    "companyId",
    "claimId",
    "expectedUpdatedAt",
  ]);

  return {
    p_company_id: requireClaimUuid(row.companyId),
    p_claim_id: requireClaimUuid(row.claimId),
    p_expected_updated_at:
      requireClaimTimestamp(row.expectedUpdatedAt),
  };
}
