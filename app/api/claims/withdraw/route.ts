import { NextResponse } from "next/server";

import {
  prepareClaimMutation,
} from "@/lib/staff-claims/api-mutation";

import {
  prepareClaimTransitionRequest,
} from "@/lib/staff-claims/claim-request-input";

import {
  handleClaimApiError,
} from "@/lib/staff-claims/api-errors";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const { supabase, body } =
      await prepareClaimMutation(
        request,
        "submissions"
      );

    const input =
      prepareClaimTransitionRequest(body);

    const { data, error } = await supabase.rpc(
      "withdraw_staff_claim",
      input
    );

    if (error) {
      throw new Error("CLAIM_MUTATION_FAILED");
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
