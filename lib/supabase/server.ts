import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

import {
  REMEMBER_ME_COOKIE,
  readRememberMe,
  applyRememberMeCookieOptions,
} from "@/lib/supabase/remember-me";

// ============================================================
// DAILY ACCOUNT
// Supabase Server Client
// ============================================================

export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },

        setAll(cookiesToSet) {
          const rememberMe = readRememberMe(
            cookieStore.get(REMEMBER_ME_COOKIE)?.value
          );

          try {
            cookiesToSet.forEach(
              ({ name, value, options }) => {
                const cookieOptions =
                  applyRememberMeCookieOptions(
                    options,
                    rememberMe
                  );

                cookieStore.set(name, value, {
                  ...cookieOptions,

                  secure:
                    process.env.NODE_ENV === "production"
                      ? true
                      : cookieOptions.secure,
                });
              }
            );
          } catch {
            // Server Components cannot always write cookies.
            // Session cookies are refreshed by the proxy.
          }
        },
      },
    }
  );
}