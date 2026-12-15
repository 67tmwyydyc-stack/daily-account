import "server-only";

import {
  randomBytes,
  createHash,
} from "node:crypto";

export function hashClaimInvitationToken(
  token: string
): string {
  if (
    typeof token !== "string" ||
    !/^[a-f0-9]{64}$/.test(token)
  ) {
    throw new Error("INVALID_INVITATION_TOKEN");
  }

  return createHash("sha256")
    .update(token, "utf8")
    .digest("hex");
}

export function createClaimInvitationToken() {
  const token = randomBytes(32).toString("hex");

  return {
    token,
    tokenHash: hashClaimInvitationToken(token),
  };
}
