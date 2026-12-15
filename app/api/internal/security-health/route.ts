import { NextResponse } from "next/server";
import { timingSafeEqual } from "node:crypto";

import {
  runPlatformSecurityHealthCheck,
} from "@/lib/platform-admin/security-health-runner";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const headers = {
  "Cache-Control": "private, no-store",
  "X-Content-Type-Options": "nosniff",
};

function authorized(request: Request): boolean {
  if (
    process.env.SECURITY_HEALTH_CRON_ENABLED !== "true"
  ) {
    return false;
  }

  const secret = process.env.SECURITY_HEALTH_CRON_SECRET;

  if (
    !secret ||
    !/^[a-f0-9]{64}$/.test(secret)
  ) {
    return false;
  }

  const supplied =
    request.headers.get("authorization") ?? "";

  const expected = `Bearer ${secret}`;

  const a = Buffer.from(supplied, "utf8");
  const b = Buffer.from(expected, "utf8");

  return a.length === b.length &&
    timingSafeEqual(a, b);
}

export async function POST(request: Request) {
  if (!authorized(request)) {
    return NextResponse.json(
      { error: "NOT_FOUND" },
      { status: 404, headers }
    );
  }

  try {
    const health =
      await runPlatformSecurityHealthCheck();

    return NextResponse.json(
      {
        success: true,
        passed: health.passed,
      },
      { headers }
    );
  } catch {
    return NextResponse.json(
      { error: "HEALTH_CHECK_FAILED" },
      { status: 500, headers }
    );
  }
}
