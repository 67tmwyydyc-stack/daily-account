import { prepareClaimMutation } from "@/lib/staff-claims/api-mutation";
import { prepareRevokeClaimMember } from "@/lib/staff-claims/company-request-input";
import { claimApiResponse } from "@/lib/staff-claims/api-response";
import { handleClaimApiError } from "@/lib/staff-claims/api-errors";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const { supabase, body } =
      await prepareClaimMutation(request, "invitations");

    const input = prepareRevokeClaimMember(body);

    const { data, error } = await supabase.rpc(
      "revoke_claim_company_member",
      input
    );

    if (error || data !== true) {
      throw new Error("MEMBER_REVOCATION_UNCONFIRMED");
    }

    return claimApiResponse({ success: true });
  } catch (error) {
    return handleClaimApiError(error);
  }
}