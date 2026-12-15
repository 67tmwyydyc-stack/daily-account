import {
  requireClaimObject,
  requireClaimUuid,
  requireClaimText,
} from "./api-validation";

export function prepareClaimCompanyRequest(
  value: unknown
) {
  const row = requireClaimObject(value, [
    "companyId",
    "name",
  ]);

  return {
    p_company_id: requireClaimUuid(row.companyId),
    p_name: requireClaimText(row.name, 100),
  };
}

export function prepareClaimInvitationRequest(
  value: unknown
) {
  const row = requireClaimObject(value, [
    "companyId",
    "role",
  ]);

  if (
    row.role !== "employee" &&
    row.role !== "approver"
  ) {
    throw new Error("INVALID_CLAIM_ROLE");
  }

  return {
    companyId: requireClaimUuid(row.companyId),
    role: row.role,
  };
}

export function prepareAcceptClaimInvitation(
  value: unknown
) {
  const row = requireClaimObject(value, [
    "token",
  ]);

  if (
    typeof row.token !== "string" ||
    !/^[a-f0-9]{64}$/.test(row.token)
  ) {
    throw new Error("INVALID_INVITATION_TOKEN");
  }

  return row.token;
}

export function prepareRevokeClaimMember(
  value: unknown
) {
  const row = requireClaimObject(value, [
    "companyId",
    "userId",
  ]);

  return {
    p_company_id: requireClaimUuid(row.companyId),
    p_user_id: requireClaimUuid(row.userId),
  };
}
