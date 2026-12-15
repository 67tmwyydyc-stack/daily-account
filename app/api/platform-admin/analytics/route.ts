import { NextResponse } from "next/server";

import {
  readPlatformAnalytics,
} from "@/lib/platform-admin/analytics-service";

export const dynamic = "force-dynamic";

const headers = {
  "Cache-Control": "private, no-store",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "no-referrer",
};

export async function GET() {
  try {
    const items = await readPlatformAnalytics();

    return NextResponse.json(
      { success: true, items },
      { headers }
    );
  } catch (error) {
    const code = error instanceof Error
      ? error.message
      : "";

    const status =
      code === "AUTH_REQUIRED" ? 401 :
      code === "ADMIN_DISABLED" ||
      code === "ADMIN_ANALYTICS_DISABLED" ||
      code === "ADMIN_ACCESS_DENIED" ? 404 : 500;

    return NextResponse.json(
      {
        error:
          status === 404 ? "NOT_FOUND" :
          status === 401 ? "AUTH_REQUIRED" :
          "ANALYTICS_LOAD_FAILED",
      },
      { status, headers }
    );
  }
}
