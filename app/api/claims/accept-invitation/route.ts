import { prepareClaimMutation } from "@/lib/staff-claims/api-mutation";
import { prepareAcceptClaimInvitation } from "@/lib/staff-claims/company-request-input";
import { hashClaimInvitationToken } from "@/lib/staff-claims/invitation-token";
import { claimApiResponse } from "@/lib/staff-claims/api-response";
import { handleClaimApiError } from "@/lib/staff-claims/api-errors";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const { supabase, body } =
      await prepareClaimMutation(request, "invitations");

    const token = prepareAcceptClaimInvitation(body);

    const { data, error } = await supabase.rpc(
      "accept_claim_invitation",
      { p_token_hash: hashClaimInvitationToken(token) }
    );

    if (
      error ||
      data?.success !== true ||
      typeof data.company_id !== "string" ||
      !/^[0-9a-f-]{36}$/i.test(data.company_id)
    ) {
      throw new Error("INVITATION_UNAVAILABLE");
    }

    return claimApiResponse({
      success: true,
      companyId: data.company_id,
    });
  } catch (error) {
    return handleClaimApiError(error);
  }
}