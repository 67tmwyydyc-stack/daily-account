import { NextResponse } from "next/server";

const headers = {
  "Cache-Control": "no-store, private",
  "Pragma": "no-cache",
  "X-Content-Type-Options": "nosniff",
};

export function pinSuccess(
  data: Record<string, unknown> = {}
) {
  return NextResponse.json(
    {
      ...data,
      success: true,
    },
    {
      status: 200,
      headers,
    }
  );
}

export function pinFailure(
  error: string,
  status: number = 400
) {
  return NextResponse.json(
    {
      success: false,
      error,
    },
    {
      status,
      headers,
    }
  );
}