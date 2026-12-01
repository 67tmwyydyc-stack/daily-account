import { NextResponse } from "next/server";
import { cookies } from "next/headers";

import { createClient } from "@/lib/supabase/server";

import {
  RECOVERY_COOKIE_NAME,
} from "@/lib/supabase/password-recovery";

import {
  RECOVERY_REQUEST_COOKIE,
} from "@/lib/supabase/recovery-request";

import {
  consumeRecoveryAuthorization,
} from "@/lib/supabase/consume-recovery";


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

function clearRecoveryCookies(
  response: NextResponse
) {
  response.cookies.delete(
    RECOVERY_COOKIE_NAME
  );

  response.cookies.delete(
    RECOVERY_REQUEST_COOKIE
  );

  return response;
}

function authorizationFailed() {
  return clearRecoveryCookies(
    jsonResponse(
      {
        success: false,
        code: "invalidAuthorization",
      },
      403
    )
  );
}

function isValidPassword(
  password: string
): boolean {
  return (
    password.length >= 8 &&
    Buffer.byteLength(password, "utf8") <= 72 &&
    /[a-z]/.test(password) &&
    /[A-Z]/.test(password) &&
    /[0-9]/.test(password)
  );
}

export async function POST(request: Request) {
  try {
    // Verify request origin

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
        {
          success: false,
          code: "resetFailed",
        },
        403
      );
    }

    // Verify request content type

    const contentType =
      request.headers.get("content-type") || "";

    if (
      contentType
        .split(";")[0]
        .trim()
        .toLowerCase() !== "application/json"
    ) {
      return jsonResponse(
        {
          success: false,
          code: "resetFailed",
        },
        415
      );
    }

    // Limit request body size

    if (!request.body) {
      return jsonResponse(
        {
          success: false,
          code: "resetFailed",
        },
        400
      );
    }

    const reader = request.body.getReader();

    const chunks: Uint8Array[] = [];
    let totalBytes = 0;

    try {
      while (true) {
        const { done, value } =
          await reader.read();

        if (done) {
          break;
        }

        totalBytes += value.byteLength;

        if (totalBytes > 2048) {
          await reader.cancel();

          return jsonResponse(
            {
              success: false,
              code: "resetFailed",
            },
            413
          );
        }

        chunks.push(value);
      }
    } finally {
      reader.releaseLock();
    }

    let body;

    try {
      body = JSON.parse(
        Buffer.concat(chunks).toString("utf8")
      );
    } catch {
      return jsonResponse(
        {
          success: false,
          code: "resetFailed",
        },
        400
      );
    }

    // Validate password

    if (
      typeof body?.password !== "string" ||
      !isValidPassword(body.password)
    ) {
      return jsonResponse(
        {
          success: false,
          code: "invalidPassword",
        },
        400
      );
    }

    const password = body.password;

    // Read recovery authorization

    const cookieStore = await cookies();

    const recoveryToken = cookieStore.get(
      RECOVERY_COOKIE_NAME
    )?.value;

    if (!recoveryToken) {
      return authorizationFailed();
    }

    // Verify authenticated user

    const supabase = await createClient();

    const {
      data: userData,
      error: userError,
    } = await supabase.auth.getUser();

    if (
      userError ||
      !userData.user
    ) {
      return authorizationFailed();
    }

    const userId = userData.user.id;

    // Verify session identity

    const {
      data: claimsData,
      error: claimsError,
    } = await supabase.auth.getClaims();

    const sessionId =
      claimsData?.claims?.session_id;

    if (
      claimsError ||
      claimsData?.claims?.sub !== userId ||
      typeof sessionId !== "string" ||
      !sessionId
    ) {
      return authorizationFailed();
    }

    // Atomically consume recovery authorization

    const consumed =
      await consumeRecoveryAuthorization(
        recoveryToken,
        userId,
        sessionId
      );

    if (!consumed) {
      return authorizationFailed();
    }

    // Update password using verified user session

    const {
      data: updatedData,
      error: updateError,
    } = await supabase.auth.updateUser({
      password,
    });

    if (
      updateError ||
      updatedData.user?.id !== userId
    ) {
      return clearRecoveryCookies(
        jsonResponse(
          {
            success: false,
            code: "resetFailed",
            requiresNewLink: true,
          },
          400
        )
      );
    }

    // Revoke refresh sessions after password reset

    let sessionsRevoked = false;

    try {
      const { error: signOutError } =
        await supabase.auth.signOut({
          scope: "global",
        });

      sessionsRevoked = !signOutError;

    } catch {
      sessionsRevoked = false;
    }

    // Password reset completed

    return clearRecoveryCookies(
      jsonResponse({
        success: true,
        sessionsRevoked,
      })
    );

  } catch {
    return clearRecoveryCookies(
      jsonResponse(
        {
          success: false,
          code: "resetFailed",
          requiresNewLink: true,
        },
        500
      )
    );
  }
}