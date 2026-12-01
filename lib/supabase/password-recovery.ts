
import "server-only";

import {
  createHmac,
  randomBytes,
  timingSafeEqual,
} from "node:crypto";

export const RECOVERY_COOKIE_NAME =
  "daily-account-password-recovery";

export const RECOVERY_MAX_AGE = 600;

type RecoveryAuthorization = {
  purpose: "password-recovery";
  userId: string;
  sessionId: string;
  issuedAt: number;
  expiresAt: number;
  nonce: string;
};

function getRecoverySecret(): string {
  const secret = process.env.PASSWORD_RECOVERY_SECRET;

  if (!secret || !/^[a-f0-9]{64}$/i.test(secret)) {
    throw new Error(
      "Password recovery secret is missing or invalid."
    );
  }

  return secret;
}

function signPayload(payload: string): string {
  return createHmac(
    "sha256",
    Buffer.from(getRecoverySecret(), "hex")
  )
    .update(payload)
    .digest("base64url");
}

export function createRecoveryAuthorization(
  userId: string,
  sessionId: string
): string {
  if (!userId || !sessionId) {
    throw new Error(
      "Missing recovery authorization identity."
    );
  }

  const now = Math.floor(Date.now() / 1000);

  const authorization: RecoveryAuthorization = {
    purpose: "password-recovery",
    userId,
    sessionId,
    issuedAt: now,
    expiresAt: now + RECOVERY_MAX_AGE,
    nonce: randomBytes(32).toString("hex"),
  };

  const payload = Buffer.from(
    JSON.stringify(authorization),
    "utf8"
  ).toString("base64url");

  const signature = signPayload(payload);

  return `${payload}.${signature}`;
}

export function verifyRecoveryAuthorization(
  token: string | undefined,
  userId: string,
  sessionId: string
): boolean {
  if (!token || !userId || !sessionId) {
    return false;
  }

  if (token.length > 4096) {
    return false;
  }

  try {
    const parts = token.split(".");

    if (parts.length !== 2) {
      return false;
    }

    const [payload, signature] = parts;

    if (!payload || !signature) {
      return false;
    }

    const expectedSignature = signPayload(payload);

    const receivedBuffer = Buffer.from(
      signature,
      "utf8"
    );

    const expectedBuffer = Buffer.from(
      expectedSignature,
      "utf8"
    );

    if (
      receivedBuffer.length !== expectedBuffer.length
    ) {
      return false;
    }

    if (
      !timingSafeEqual(
        receivedBuffer,
        expectedBuffer
      )
    ) {
      return false;
    }

    const authorization = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8")
    ) as RecoveryAuthorization;

    const now = Math.floor(Date.now() / 1000);

    if (
      authorization.purpose !== "password-recovery" ||
      authorization.userId !== userId ||
      authorization.sessionId !== sessionId
    ) {
      return false;
    }

    if (
      !Number.isSafeInteger(authorization.issuedAt) ||
      !Number.isSafeInteger(authorization.expiresAt)
    ) {
      return false;
    }

    if (
      authorization.issuedAt > now ||
      authorization.expiresAt <= now ||
      authorization.expiresAt -
        authorization.issuedAt !== RECOVERY_MAX_AGE
    ) {
      return false;
    }

    if (
      typeof authorization.nonce !== "string" ||
      !/^[a-f0-9]{64}$/.test(authorization.nonce)
    ) {
      return false;
    }

    return true;

  } catch {
    return false;
  }
}

export function getRecoveryCookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge: RECOVERY_MAX_AGE,
  };
}
