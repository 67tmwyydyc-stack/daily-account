import { NextResponse } from "next/server";

import { BILLING_FEATURES } from "@/lib/billing/config";

import {
  readMyBillingSnapshot,
} from "@/lib/billing/read-service";

export const dynamic = "force-dynamic";

const headers = {
  "Cache-Control": "private, no-store",
  "X-Content-Type-Options": "nosniff",
};

export async function GET() {
  if (!BILLING_FEATURES.pricingPage) {
    return NextResponse.json(
      { error: "BILLING_UNAVAILABLE" },
      { status: 404, headers }
    );
  }

  try {
    const snapshot = await readMyBillingSnapshot();

    return NextResponse.json(
      { success: true, snapshot },
      { headers }
    );
  } catch (error) {
    const unauthorized =
      error instanceof Error &&
      error.message === "AUTH_REQUIRED";

    return NextResponse.json(
      {
        error: unauthorized
          ? "AUTH_REQUIRED"
          : "BILLING_LOAD_FAILED",
      },
      {
        status: unauthorized ? 401 : 500,
        headers,
      }
    );
  }
}
