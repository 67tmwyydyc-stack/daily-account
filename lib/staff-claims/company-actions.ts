type CompanyAction =
  | "create-company"
  | "create-invitation"
  | "accept-invitation"
  | "revoke-invitation"
  | "revoke-member";

const UUID =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function execute(
  action: CompanyAction,
  body: Record<string, unknown>
): Promise<Record<string, unknown>> {
  const response = await fetch(`/api/claims/${action}`, {
    method: "POST",
    credentials: "same-origin",
    cache: "no-store",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    throw new Error("COMPANY_ACTION_UNCONFIRMED");
  }

  const data = await response.json();

  if (
    !data ||
    typeof data !== "object" ||
    data.success !== true
  ) {
    throw new Error("COMPANY_ACTION_UNCONFIRMED");
  }

  return data;
}

export async function createClaimCompany(
  companyId: string,
  name: string
) {
  const data = await execute("create-company", {
    companyId,
    name: name.trim(),
  });

  if (data.companyId !== companyId) {
    throw new Error("COMPANY_CREATION_UNCONFIRMED");
  }

  return companyId;
}

export async function createClaimInvitation(
  companyId: string,
  role: "employee" | "approver" = "employee"
) {
  const data = await execute("create-invitation", {
    companyId,
    role,
  });

  if (
    typeof data.invitationId !== "string" ||
    !UUID.test(data.invitationId) ||
    typeof data.token !== "string" ||
    !/^[a-f0-9]{64}$/.test(data.token)
  ) {
    throw new Error("INVITATION_UNCONFIRMED");
  }

  return {
    invitationId: data.invitationId,
    token: data.token,
  };
}

export async function acceptClaimInvitation(token: string) {
  const data = await execute("accept-invitation", {
    token: token.trim(),
  });

  if (
    typeof data.companyId !== "string" ||
    !UUID.test(data.companyId)
  ) {
    throw new Error("INVITATION_UNCONFIRMED");
  }

  return data.companyId;
}

export async function revokeClaimInvitation(
  companyId: string,
  invitationId: string
) {
  await execute("revoke-invitation", {
    companyId,
    invitationId,
  });
}

export async function revokeClaimMember(
  companyId: string,
  userId: string
) {
  await execute("revoke-member", {
    companyId,
    userId,
  });
}