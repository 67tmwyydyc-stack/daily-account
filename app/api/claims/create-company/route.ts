import { prepareClaimMutation } from "@/lib/staff-claims/api-mutation";
import { prepareClaimCompanyRequest } from "@/lib/staff-claims/company-request-input";
import { claimApiResponse } from "@/lib/staff-claims/api-response";
import { handleClaimApiError } from "@/lib/staff-claims/api-errors";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const { supabase, body } =
      await prepareClaimMutation(request, "companyCreation");

    const input = prepareClaimCompanyRequest(body);

    const { data, error } = await supabase.rpc(
      "create_claim_company",
      input
    );

    if (
      error ||
      !data ||
      data.id !== input.p_company_id ||
      data.name !== input.p_name ||
      data.currency !== "MYR" ||
      data.is_archived !== false
    ) {
      throw new Error("COMPANY_CREATION_UNCONFIRMED");
    }

    return claimApiResponse({
      success: true,
      companyId: data.id,
    });
  } catch (error) {
    return handleClaimApiError(error);
  }
}