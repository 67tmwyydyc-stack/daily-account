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

    const { data, error } = await supabase.rpc(
      "record_staff_claim_payment",
      input
    );

    if (error) {
      throw new Error("CLAIM_PAYMENT_FAILED");
    }

    if (
      !data ||
      data.success !== true ||
      typeof data.duplicate !== "boolean" ||
      typeof data.payment_id !== "string" ||
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(data.payment_id)
    ) {
      throw new Error("INVALID_CLAIM_PAYMENT_RESPONSE");
    }

    return claimApiResponse({
      success: true,
      paymentId: data.payment_id,
      duplicate: data.duplicate,
    });
  } catch (error) {
    return handleClaimApiError(error);
  }
}
