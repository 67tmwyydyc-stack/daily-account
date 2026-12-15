import { NextResponse } from "next/server";

import {
  uploadStaffClaimReceipt,
} from "@/lib/staff-claims/receipt-upload-service";

import {
  handleClaimApiError,
} from "@/lib/staff-claims/api-errors";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const result = await uploadStaffClaimReceipt(
      request
    );

    return NextResponse.json(result, {
      headers: {
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    return handleClaimApiError(error);
  }
}
