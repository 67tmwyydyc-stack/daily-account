import { requireClaimFeature } from "@/lib/staff-claims/api-feature";
import { requireClaimApiUser } from "@/lib/staff-claims/api-auth";
import { requireClaimUuid } from "@/lib/staff-claims/api-validation";
import { normalizeClaimReceiptList } from "@/lib/staff-claims/receipt-list-normalize";
import { claimApiResponse } from "@/lib/staff-claims/api-response";
import { handleClaimApiError } from "@/lib/staff-claims/api-errors";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    requireClaimFeature("attachments");

    const params = new URL(request.url).searchParams;
    const allowed = ["companyId", "claimId"];

    for (const key of params.keys()) {
      if (!allowed.includes(key)) {
        throw new Error("INVALID_REQUEST");
      }
    }

    for (const key of allowed) {
      if (params.getAll(key).length !== 1) {
        throw new Error("INVALID_REQUEST");
      }
    }

    const companyId = requireClaimUuid(params.get("companyId"));
    const claimId = requireClaimUuid(params.get("claimId"));

    const { supabase } = await requireClaimApiUser();

    const { data, error } = await supabase.rpc(
      "get_staff_claim_receipt_list",
      {
        p_company_id: companyId,
        p_claim_id: claimId,
        p_limit: 100,
        p_offset: 0,
      }
    );

    if (error) {
      throw new Error("ATTACHMENT_UNAVAILABLE");
    }

    const items = normalizeClaimReceiptList(
      data, companyId, claimId, 100, 0
    );

    return claimApiResponse({
      success: true,
      companyId,
      claimId,
      items,
    });
  } catch (error) {
    return handleClaimApiError(error);
  }
}
