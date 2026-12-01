// ============================================================
// DAILY ACCOUNT
// Remember Me Configuration
// ============================================================

export const REMEMBER_ME_COOKIE =
  "daily-account-remember-me";

export const REMEMBER_ME_MAX_AGE =
  30 * 24 * 60 * 60;

export const REMEMBER_ME_DEFAULT = false;

export type RememberMeMode =
  | "persistent"
  | "session";

// ============================================================
// Read Remember Me Preference
// ============================================================

export function readRememberMe(
  value: string | undefined
): boolean {
  return value === "persistent";
}

// ============================================================
// Convert Preference to Cookie Value
// ============================================================

export function getRememberMeValue(
  rememberMe: boolean
): RememberMeMode {
  return rememberMe
    ? "persistent"
    : "session";
}

// ============================================================
// Remember Me Preference Cookie Options
// ============================================================

export function getRememberMeCookieOptions(
  rememberMe: boolean
) {
  return {
    path: "/",

    sameSite: "lax" as const,

    secure:
      process.env.NODE_ENV === "production",

    httpOnly: false,

    ...(rememberMe
      ? {
          maxAge: REMEMBER_ME_MAX_AGE,
        }
      : {}),
  };
}

// ============================================================
// Apply Remember Me to Authentication Cookies
// ============================================================

export function applyRememberMeCookieOptions<
  T extends {
    maxAge?: number;
    expires?: Date;
  },
>(
  options: T,
  rememberMe: boolean
): T {
  const updatedOptions = {
    ...options,
  };

  // Preserve cookie deletion instructions.

  if (
    typeof updatedOptions.maxAge === "number" &&
    updatedOptions.maxAge <= 0
  ) {
    return updatedOptions;
  }

  if (
    updatedOptions.expires instanceof Date &&
    updatedOptions.expires.getTime() <= Date.now()
  ) {
    return updatedOptions;
  }

  // Remove existing expiration settings.

  delete updatedOptions.maxAge;
  delete updatedOptions.expires;

  // Persistent login cookie.

  if (rememberMe) {
    updatedOptions.maxAge =
      REMEMBER_ME_MAX_AGE;
  }

  // Otherwise, use a browser session cookie.

  return updatedOptions;
}