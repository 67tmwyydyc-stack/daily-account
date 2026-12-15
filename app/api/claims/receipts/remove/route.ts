import { NextResponse } from "next/server";

import {
  prepareClaimMutation,
} from "@/lib/staff-claims/api-mutation";

import {
  prepareClaimReceiptRemoval,
} from "@/lib/staff-claims/receipt-request-input";

import {
  handleClaimApiError,
} from "@/lib/staff-claims/api-errors";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const { supabase, body } =
      await prepareClaimMutation(
        request,
        "attachments"
      );

    const input = prepareClaimReceiptRemoval(body);

    const { data, error } = await supabase.rpc(
      "remove_staff_claim_receipt",
      input
    );

    if (error) {
      throw new Error("RECEIPT_REMOVAL_FAILED");
    }

    if (
      !data ||
      data.attachment_id !== input.p_attachment_id ||
      data.status !== "removed"
    ) {
      throw new Error("INVALID_RECEIPT_RESPONSE");
    }

    return NextResponse.json(
      {
        attachmentId: data.attachment_id,
        status: "removed",
      },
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
