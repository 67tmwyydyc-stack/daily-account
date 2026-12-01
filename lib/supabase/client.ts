import { createBrowserClient } from "@supabase/ssr";

import {
  REMEMBER_ME_COOKIE,
  readRememberMe,
  getRememberMeValue,
  getRememberMeCookieOptions,
  applyRememberMeCookieOptions,
} from "@/lib/supabase/remember-me";

// ============================================================
// Read Browser Cookies
// ============================================================

function getBrowserCookies() {
  if (typeof document === "undefined") {
    return [];
  }

  return document.cookie
    .split(";")
    .map((cookie) => cookie.trim())
    .filter(Boolean)
    .map((cookie) => {
      const separator = cookie.indexOf("=");

      if (separator === -1) {
        return {
          name: cookie,
          value: "",
        };
      }

      const name = cookie.slice(0, separator);
      const rawValue = cookie.slice(separator + 1);

      let value = rawValue;

      try {
        value = decodeURIComponent(rawValue);
      } catch {
        // Preserve the original cookie value.
      }

      return {
        name,
        value,
      };
    });
}

// ============================================================
// Read Remember Me Preference
// ============================================================

export function getRememberMePreference(): boolean {
  const cookie = getBrowserCookies().find(
    ({ name }) => name === REMEMBER_ME_COOKIE
  );

  return readRememberMe(cookie?.value);
}

// ============================================================
// Save Remember Me Preference
// ============================================================

export function setRememberMePreference(
  rememberMe: boolean
) {
  if (typeof document === "undefined") {
    return;
  }

  const options =
    getRememberMeCookieOptions(rememberMe);

  const parts = [
    `${REMEMBER_ME_COOKIE}=${getRememberMeValue(
      rememberMe
    )}`,
    "Path=/",
    "SameSite=Lax",
  ];

  if (options.secure) {
    parts.push("Secure");
  }

  if (rememberMe && options.maxAge) {
    parts.push(`Max-Age=${options.maxAge}`);
  }

  document.cookie = parts.join("; ");
}

// ============================================================
// Clear Remember Me Preference
// ============================================================

export function clearRememberMePreference() {
  if (typeof document === "undefined") {
    return;
  }

  const secure =
    process.env.NODE_ENV === "production"
      ? "; Secure"
      : "";

  document.cookie =
    `${REMEMBER_ME_COOKIE}=; ` +
    `Path=/; Max-Age=0; SameSite=Lax${secure}`;
}

// ============================================================
// Supabase Browser Client
// ============================================================

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return getBrowserCookies();
        },

        setAll(cookiesToSet) {
          if (typeof document === "undefined") {
            return;
          }

          const rememberMe =
            getRememberMePreference();

          cookiesToSet.forEach(
            ({ name, value, options }) => {
              const cookieOptions =
                applyRememberMeCookieOptions(
                  options,
                  rememberMe
                );

              const parts = [
                `${name}=${encodeURIComponent(value)}`,
                `Path=${cookieOptions.path || "/"}`,
              ];

              if (
                typeof cookieOptions.maxAge === "number"
              ) {
                parts.push(
                  `Max-Age=${Math.floor(
                    cookieOptions.maxAge
                  )}`
                );
              }

              if (
                cookieOptions.expires instanceof Date
              ) {
                parts.push(
                  `Expires=${cookieOptions.expires.toUTCString()}`
                );
              }

              if (cookieOptions.domain) {
                parts.push(
                  `Domain=${cookieOptions.domain}`
                );
              }

              if (cookieOptions.sameSite === true) {
                parts.push("SameSite=Strict");
              } else if (
                typeof cookieOptions.sameSite === "string"
              ) {
                parts.push(
                  `SameSite=${cookieOptions.sameSite}`
                );
              } else {
                parts.push("SameSite=Lax");
              }

              if (
                cookieOptions.secure ||
                process.env.NODE_ENV === "production"
              ) {
                parts.push("Secure");
              }

              document.cookie = parts.join("; ");
            }
          );
        },
      },
    }
  );
}