import { NextResponse } from "next/server";

import {
  readPlatformSecuritySummary,
} from "@/lib/platform-admin/security-service";

export const dynamic = "force-dynamic";

const headers = {
  "Cache-Control": "private, no-store",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "no-referrer",
};

export async function GET() {
  try {
    const summary =
      await readPlatformSecuritySummary();

    return NextResponse.json(
      { success: true, summary },
      { headers }
    );
  } catch (error) {
    const code =
      error instanceof Error
        ? error.message
        : "";

    if (
      code === "ADMIN_DISABLED" ||
      code === "ADMIN_SECURITY_DISABLED" ||
      code === "ADMIN_ACCESS_DENIED"
    ) {
      return NextResponse.json(
        { error: "NOT_FOUND" },
        { status: 404, headers }
      );
    }

    if (code === "AUTH_REQUIRED") {
      return NextResponse.json(
        { error: "AUTH_REQUIRED" },
        { status: 401, headers }
      );
    }

    return NextResponse.json(
      { error: "SECURITY_SUMMARY_FAILED" },
      { status: 500, headers }
    );
  }
}
