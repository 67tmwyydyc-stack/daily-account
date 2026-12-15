import { NextResponse } from "next/server";

import {
  readPlatformSecurityEvents,
} from "@/lib/platform-admin/security-event-service";

export const dynamic = "force-dynamic";

const headers = {
  "Cache-Control": "private, no-store",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "no-referrer",
};

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);

    const limit = Number(
      url.searchParams.get("limit") ?? "50"
    );

    const offset = Number(
      url.searchParams.get("offset") ?? "0"
    );

    const items = await readPlatformSecurityEvents(
      limit,
      offset
    );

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
      code === "INVALID_PAGINATION" ? 400 :
      code === "ADMIN_DISABLED" ||
      code === "ADMIN_SECURITY_DISABLED" ||
      code === "ADMIN_ACCESS_DENIED" ? 404 : 500;

    return NextResponse.json(
      {
        error:
          status === 404 ? "NOT_FOUND" :
          status === 401 ? "AUTH_REQUIRED" :
          status === 400 ? "INVALID_PAGINATION" :
          "SECURITY_EVENT_LOAD_FAILED",
      },
      { status, headers }
    );
  }
}
