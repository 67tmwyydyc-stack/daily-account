import "server-only";

export function requireClaimRequestOrigin(
  request: Request
) {
  const configured = process.env.CLAIM_APP_ORIGIN;

  const allowed = configured
    ? new URL(configured).origin
    : process.env.NODE_ENV === "development"
      ? "http://localhost:3000"
      : null;

  if (!allowed) {
    throw new Error("CLAIM_ORIGIN_NOT_CONFIGURED");
  }

  if (
    process.env.NODE_ENV === "production" &&
    !allowed.startsWith("https://")
  ) {
    throw new Error("CLAIM_ORIGIN_NOT_CONFIGURED");
  }

  const origin = request.headers.get("origin");
  const fetchSite = request.headers.get("sec-fetch-site");

  if (
    origin !== allowed ||
    fetchSite === "cross-site"
  ) {
    throw new Error("CLAIM_ORIGIN_DENIED");
  }
}
