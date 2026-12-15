import { NextResponse } from "next/server";

import {
  readPlatformSecurityHealth,
} from "@/lib/platform-admin/security-health-service";

export const dynamic = "force-dynamic";

const headers = {
  "Cache-Control": "private, no-store",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "no-referrer",
};

export async function GET() {
  try {
    const health = await readPlatformSecurityHealth();

    return NextResponse.json(
      { success: true, health },
      { headers }
    );
  } catch (error) {
    const code = error instanceof Error
      ? error.message
      : "";

    const status =
      code === "AUTH_REQUIRED" ? 401 :
      code === "ADMIN_DISABLED" ||
      code === "ADMIN_SECURITY_DISABLED" ||
      code === "ADMIN_ACCESS_DENIED" ? 404 : 500;

    return NextResponse.json(
      {
        error:
          status === 404 ? "NOT_FOUND" :
          status === 401 ? "AUTH_REQUIRED" :
          "SECURITY_HEALTH_LOAD_FAILED",
      },
      { status, headers }
    );
  }
}
