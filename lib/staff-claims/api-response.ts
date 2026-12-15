import "server-only";

import { NextResponse } from "next/server";

export function claimApiResponse(
  data: unknown,
  status = 200
) {
  return NextResponse.json(data, {
    status,
    headers: {
      "Cache-Control": "private, no-store, max-age=0",
      "Pragma": "no-cache",
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "no-referrer",
    },
  });
}

export function claimApiError(
  code: string,
  status = 400
) {
  return claimApiResponse({
    success: false,
    error: code,
  }, status);
}
