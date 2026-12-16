import { NextResponse } from "next/server";

export function mobileResponse(
  body: Record<string, unknown>,
  status = 200
) {
  return NextResponse.json(body, {
    status,
    headers: {
      "Cache-Control": "private, no-store, max-age=0",
      "Pragma": "no-cache",
      "Vary": "Authorization",
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "no-referrer",
    },
  });
}

export function mobileFailure(
  code: string,
  status: number
) {
  return mobileResponse(
    { success: false, code },
    status
  );
}