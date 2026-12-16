import { NextResponse } from "next/server";

import {
  prepareClaimMutation,
} from "@/lib/staff-claims/api-mutation";

import {
  prepareClaimInformationRequest,
} from "@/lib/staff-claims/review-request-input";

import {
  handleClaimApiError,
} from "@/lib/staff-claims/api-errors";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const { supabase, body } =
      await prepareClaimMutation(
        request,
        "approvals"
      );

    const input = prepareClaimInformationRequest(body);

    const { data, error } = await supabase.rpc(
      "request_staff_claim_information",
      input
    );

    if (error) {
      throw new Error("CLAIM_REVIEW_FAILED");
    }

    if (
      !data ||
      data.id !== input.p_claim_id ||
      data.company_id !== input.p_company_id
    ) {
      throw new Error("INVALID_CLAIM_MUTATION_RESPONSE");
    }

    return NextResponse.json(
      { success: true },
      {
        headers: {
          "Cache-Control": "private, no-store",
          "X-Content-Type-Options": "nosniff",
        },
      }
    );
  } catch (error) {
    return handleClaimApiError(error);
  }
}
