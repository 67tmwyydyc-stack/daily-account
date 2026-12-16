import { prepareClaimMutation } from "@/lib/staff-claims/api-mutation";
import { requireClaimObject, requireClaimUuid } from "@/lib/staff-claims/api-validation";
import { claimApiResponse } from "@/lib/staff-claims/api-response";
import { handleClaimApiError } from "@/lib/staff-claims/api-errors";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const { supabase, body } =
      await prepareClaimMutation(request, "invitations");

    const input = requireClaimObject(body, [
      "companyId",
      "invitationId",
    ]);

    const { data, error } = await supabase.rpc(
      "revoke_claim_invitation",
      {
        p_company_id: requireClaimUuid(input.companyId),
        p_invitation_id: requireClaimUuid(input.invitationId),
      }
    );

    if (error || data !== true) {
      throw new Error("INVITATION_REVOCATION_UNCONFIRMED");
    }

    return claimApiResponse({ success: true });
  } catch (error) {
    return handleClaimApiError(error);
  }
}