import { prepareClaimMutation } from "@/lib/staff-claims/api-mutation";
import { prepareClaimPaymentRequest } from "@/lib/staff-claims/payment-request-input";
import { handleClaimApiError } from "@/lib/staff-claims/api-errors";
import { claimApiResponse } from "@/lib/staff-claims/api-response";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const { supabase, body } =
      await prepareClaimMutation(request, "payments");

    const input = prepareClaimPaymentRequest(body);

    const { error } = await supabase.rpc(
      "record_staff_claim_payment",
      input
    );

    if (error) {
      throw new Error("CLAIM_PAYMENT_FAILED");
    }

    return claimApiResponse({ success: true });
  } catch (error) {
    return handleClaimApiError(error);
  }
}
