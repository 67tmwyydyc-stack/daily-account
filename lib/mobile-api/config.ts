import "server-only";

export function isMobileApiEnabled(): boolean {
  return process.env.MOBILE_API_ENABLED === "true";
}

export const MOBILE_API_VERSION = 1;

export const MOBILE_API_LIMITS = {
  authorizationLength: 8192,
  requestBytes: 16384,
} as const;