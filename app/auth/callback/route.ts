import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  createClient as createRecoveryClient,
} from "@supabase/supabase-js";

import { createClient } from "@/lib/supabase/server";

import {
  RECOVERY_REQUEST_COOKIE,
  RECOVERY_STORAGE_KEY,
  verifyRecoveryRequest,
  matchesRecoveryEmail,
} from "@/lib/supabase/recovery-request";

import {
  RECOVERY_COOKIE_NAME,
  createRecoveryAuthorization,
  getRecoveryCookieOptions,
} from "@/lib/supabase/password-recovery";


export async function GET(request: Request) {
  const { searchParams, origin } =
    new URL(request.url);

  const code = searchParams.get("code");
  const next = searchParams.get("next");

  const isPasswordReset =
    next === "/reset-password";

  const isGoogleLogin =
    next === "/dashboard";

  const errorPath = isPasswordReset
    ? "/forgot-password?error=reset_link_invalid"
    : isGoogleLogin
      ? "/login?error=google_login_failed"
      : "/login?error=verification_failed";

  function redirectTo(path: string) {
    const response = NextResponse.redirect(
      new URL(path, origin)
    );

    response.headers.set(
      "Cache-Control",
      "no-store, max-age=0"
    );

    response.headers.set(
      "Referrer-Policy",
      "no-referrer"
    );

    return response;
  }

  function recoveryFailed() {
    const response = redirectTo(
      "/forgot-password?error=reset_link_invalid"
    );

    response.cookies.delete(
      RECOVERY_REQUEST_COOKIE
    );

    response.cookies.delete(
      RECOVERY_COOKIE_NAME
    );

    return response;
  }

  if (!code) {
    return isPasswordReset
      ? recoveryFailed()
      : redirectTo(errorPath);
  }

  try {
    const supabase = await createClient();

    // Password recovery verification

    if (isPasswordReset) {
      const cookieStore = await cookies();

      const requestToken = cookieStore.get(
        RECOVERY_REQUEST_COOKIE
      )?.value;

      const recoveryRequest =
        verifyRecoveryRequest(requestToken);

      if (!recoveryRequest) {
        return recoveryFailed();
      }

      const storage = new Map<string, string>();

      storage.set(
        `${RECOVERY_STORAGE_KEY}-flow-${recoveryRequest.flowId}-code-verifier`,
        recoveryRequest.verifier
      );

      storage.set(
        `${RECOVERY_STORAGE_KEY}-flows-code-verifier`,
        JSON.stringify([
          recoveryRequest.flowId,
        ])
      );

      storage.set(
        `${RECOVERY_STORAGE_KEY}-code-verifier`,
        recoveryRequest.verifier
      );

      const recoveryClient =
        createRecoveryClient(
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

      const { data, error } =
        await recoveryClient.auth.exchangeCodeForSession(
          code,
          {
            flowId: recoveryRequest.flowId,
          }
        );

      if (
        error ||
        !data.user ||
        !data.session
      ) {
        return recoveryFailed();
      }

      const {
        data: verifiedUserData,
        error: verifiedUserError,
      } = await recoveryClient.auth.getUser(
        data.session.access_token
      );

      const verifiedUser =
        verifiedUserData.user;

      if (
        verifiedUserError ||
        !verifiedUser ||
        verifiedUser.id !== data.user.id ||
        !matchesRecoveryEmail(
          recoveryRequest,
          verifiedUser.email
        )
      ) {
        return recoveryFailed();
      }

      const {
        data: claimsData,
        error: claimsError,
      } = await recoveryClient.auth.getClaims(
        data.session.access_token
      );

      const sessionId =
        claimsData?.claims?.session_id;

      if (
        claimsError ||
        claimsData?.claims?.sub !==
          verifiedUser.id ||
        typeof sessionId !== "string" ||
        !sessionId
      ) {
        return recoveryFailed();
      }

      const authorization =
        createRecoveryAuthorization(
          verifiedUser.id,
          sessionId
        );

      const {
        data: sessionData,
        error: sessionError,
      } = await supabase.auth.setSession({
        access_token:
          data.session.access_token,

        refresh_token:
          data.session.refresh_token,
      });

      if (
        sessionError ||
        !sessionData.session ||
        sessionData.user?.id !==
          verifiedUser.id
      ) {
        return recoveryFailed();
      }

      const response =
        redirectTo("/reset-password");

      response.cookies.delete(
        RECOVERY_REQUEST_COOKIE
      );

      response.cookies.set(
        RECOVERY_COOKIE_NAME,
        authorization,
        getRecoveryCookieOptions()
      );

      return response;
    }

    // Existing registration verification

    const { data, error } =
      await supabase.auth.exchangeCodeForSession(
        code
      );

    if (
      error ||
      !data.user ||
      !data.session
    ) {
      return redirectTo(errorPath);
    }

    const response = redirectTo(
      isGoogleLogin
        ? "/dashboard"
        : "/login?verified=true"
    );

    response.cookies.delete(
      RECOVERY_REQUEST_COOKIE
    );

    response.cookies.delete(
      RECOVERY_COOKIE_NAME
    );

    return response;
  } catch {
    return isPasswordReset
      ? recoveryFailed()
      : redirectTo(errorPath);
  }
}