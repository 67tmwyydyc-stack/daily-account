import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

import {
  REMEMBER_ME_COOKIE,
  readRememberMe,
  applyRememberMeCookieOptions,
} from "@/lib/supabase/remember-me";

// ============================================================
// DAILY ACCOUNT
// Supabase Session Proxy
// ============================================================

export async function updateSession(
  request: NextRequest
) {
  let supabaseResponse = NextResponse.next({
    request,
  });

  // Read the current Remember Me preference.

  const rememberMe = readRememberMe(
    request.cookies.get(REMEMBER_ME_COOKIE)?.value
  );

  // Create Supabase server client.

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },

        setAll(cookiesToSet) {
          // Update cookies for the current request.

          cookiesToSet.forEach(
            ({ name, value }) => {
              request.cookies.set(name, value);
            }
          );

          supabaseResponse = NextResponse.next({
            request,
          });

          // Preserve Remember Me during session refresh.

          cookiesToSet.forEach(
            ({ name, value, options }) => {
              const cookieOptions =
                applyRememberMeCookieOptions(
                  options,
                  rememberMe
                );

              supabaseResponse.cookies.set(
                name,
                value,
                {
                  ...cookieOptions,

                  secure:
                    process.env.NODE_ENV === "production"
                      ? true
                      : cookieOptions.secure,
                }
              );
            }
          );

          // Prevent caching responses containing
          // refreshed authentication cookies.

          supabaseResponse.headers.set(
            "Cache-Control",
            "private, no-store, max-age=0"
          );
        },
      },
    }
  );

  // Validate authentication claims and refresh
  // the session when necessary.

  await supabase.auth.getClaims();

  return supabaseResponse;
}