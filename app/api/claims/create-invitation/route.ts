import { prepareClaimMutation } from "@/lib/staff-claims/api-mutation";
import { prepareClaimInvitationRequest } from "@/lib/staff-claims/company-request-input";
import { createClaimInvitationToken } from "@/lib/staff-claims/invitation-token";
import { claimApiResponse } from "@/lib/staff-claims/api-response";
import { handleClaimApiError } from "@/lib/staff-claims/api-errors";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const { supabase, body } =
      await prepareClaimMutation(request, "invitations");

    const input = prepareClaimInvitationRequest(body);
    const { token, tokenHash } = createClaimInvitationToken();

    const { data, error } = await supabase.rpc(
      "create_claim_invitation",
      {
        p_company_id: input.companyId,
        p_token_hash: tokenHash,
        p_role: input.role,
      }
    );

    if (
      error ||
      typeof data !== "string" ||
      !/^[0-9a-f-]{36}$/i.test(data)
    ) {
      throw new Error("INVITATION_UNCONFIRMED");
    }

    return claimApiResponse({
      success: true,
      invitationId: data,
      token,
      expiresInHours: 24,
    });
  } catch (error) {
    return handleClaimApiError(error);
  }
}