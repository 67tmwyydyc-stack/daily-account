import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

import {
  isValidEmail,
  normalizeEmail,
} from "@/lib/validation";

import {
  RECOVERY_REQUEST_COOKIE,
  RECOVERY_STORAGE_KEY,
  createRecoveryRequest,
  getRecoveryRequestCookieOptions,
} from "@/lib/supabase/recovery-request";

export const runtime = "nodejs";

function jsonResponse(
  body: Record<string, unknown>,
  status = 200
) {
  return NextResponse.json(body, {
    status,
    headers: {
      "Cache-Control": "no-store, max-age=0",
      "Referrer-Policy": "no-referrer",
    },
  });
}

export async function POST(request: Request) {
  try {
    const appOrigin =
      process.env.APP_ORIGIN ||
      (process.env.NODE_ENV !== "production"
        ? "http://localhost:3000"
        : "");

    if (
      !appOrigin ||
      request.headers.get("origin") !== appOrigin
    ) {
      return jsonResponse(
        { success: false, code: "resetFailed" },
        403
      );
    }

    const contentType =
      request.headers.get("content-type") || "";

    if (
      !contentType
        .toLowerCase()
        .includes("application/json")
    ) {
      return jsonResponse(
        { success: false, code: "resetFailed" },
        415
      );
    }

    const rawBody = await request.text();

    if (
      Buffer.byteLength(rawBody, "utf8") > 2048
    ) {
      return jsonResponse(
        { success: false, code: "resetFailed" },
        413
      );
    }

    let body;

    try {
      body = JSON.parse(rawBody);
    } catch {
      return jsonResponse(
        { success: false, code: "resetFailed" },
        400
      );
    }

    if (typeof body?.email !== "string") {
      return jsonResponse(
        { success: false, code: "invalidEmail" },
        400
      );
    }

    const email = normalizeEmail(body.email);

    if (!isValidEmail(email)) {
      return jsonResponse(
        { success: false, code: "invalidEmail" },
        400
      );
    }

    const secret =
      process.env.PASSWORD_RECOVERY_SECRET;

    if (
      !secret ||
      !/^[a-f0-9]{64}$/i.test(secret)
    ) {
      return jsonResponse(
        { success: false, code: "resetFailed" },
        500
      );
    }

    const storage = new Map<string, string>();

    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
      {
        auth: {
          flowType: "pkce",
          autoRefreshToken: false,
          persistSession: true,
          detectSessionInUrl: false,
          storageKey: RECOVERY_STORAGE_KEY,

          storage: {
            getItem(key) {
              return storage.get(key) ?? null;
            },

            setItem(key, value) {
              storage.set(key, value);
            },

            removeItem(key) {
              storage.delete(key);
            },
          },
        },
      }
    );

    const { error } =
      await supabase.auth.resetPasswordForEmail(
        email,
        {
          redirectTo:
            `${appOrigin}/auth/callback?next=/reset-password`,
        }
      );

    if (error) {
      if (
        error.status === 429 ||
        error.code === "over_email_send_rate_limit" ||
        error.code === "over_request_rate_limit"
      ) {
        return jsonResponse(
          { success: false, code: "rateLimit" },
          429
        );
      }

      if (error.code === "user_not_found") {
        const response = jsonResponse({
          success: true,
        });

        response.cookies.delete(
          RECOVERY_REQUEST_COOKIE
        );

        return response;
      }

      return jsonResponse(
        { success: false, code: "resetFailed" },
        400
      );
    }

    const flowIndexRaw = storage.get(
      `${RECOVERY_STORAGE_KEY}-flows-code-verifier`
    );

    if (!flowIndexRaw) {
      return jsonResponse(
        { success: false, code: "resetFailed" },
        500
      );
    }

    const flowIndex: unknown =
      JSON.parse(flowIndexRaw);

    if (
      !Array.isArray(flowIndex) ||
      flowIndex.length !== 1
    ) {
      return jsonResponse(
        { success: false, code: "resetFailed" },
        500
      );
    }

    const flowId = flowIndex[0];

    if (
      typeof flowId !== "string" ||
      !/^[a-zA-Z0-9_-]{1,128}$/.test(flowId)
    ) {
      return jsonResponse(
        { success: false, code: "resetFailed" },
        500
      );
    }

    const verifier = storage.get(
      `${RECOVERY_STORAGE_KEY}-flow-${flowId}-code-verifier`
    );

    if (!verifier) {
      return jsonResponse(
        { success: false, code: "resetFailed" },
        500
      );
    }

    const recoveryToken =
      createRecoveryRequest(
        email,
        verifier,
        flowId
      );

    const response = jsonResponse({
      success: true,
    });

    response.cookies.set(
      RECOVERY_REQUEST_COOKIE,
      recoveryToken,
      getRecoveryRequestCookieOptions()
    );

    return response;
  } catch {
    return jsonResponse(
      { success: false, code: "resetFailed" },
      500
    );
  }
}