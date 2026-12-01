import "server-only";

import {
  createHash,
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
  const secret =
    process.env.PASSWORD_RECOVERY_SECRET;

  if (
    !secret ||
    !/^[a-f0-9]{64}$/i.test(secret)
  ) {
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

function isValidUuid(value: string): boolean {
  return /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(
    value
  );
}

export function createRecoveryAuthorization(
  userId: string,
  sessionId: string
): string {
  if (
    !isValidUuid(userId) ||
    !isValidUuid(sessionId)
  ) {
    throw new Error(
      "Invalid recovery authorization identity."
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

export function readRecoveryAuthorization(
  token: string | undefined,
  userId: string,
  sessionId: string
): RecoveryAuthorization | null {
  if (
    !token ||
    token.length > 4096 ||
    !isValidUuid(userId) ||
    !isValidUuid(sessionId)
  ) {
    return null;
  }

  try {
    const parts = token.split(".");

    if (parts.length !== 2) {
      return null;
    }

    const [payload, signature] = parts;

    if (
      !payload ||
      !/^[A-Za-z0-9_-]+$/.test(payload) ||
      !/^[A-Za-z0-9_-]{43}$/.test(signature)
    ) {
      return null;
    }

    const expectedSignature =
      signPayload(payload);

    const receivedBuffer = Buffer.from(
      signature,
      "utf8"
    );

    const expectedBuffer = Buffer.from(
      expectedSignature,
      "utf8"
    );

    if (
      receivedBuffer.length !==
        expectedBuffer.length ||
      !timingSafeEqual(
        receivedBuffer,
        expectedBuffer
      )
    ) {
      return null;
    }

    const authorization = JSON.parse(
      Buffer.from(
        payload,
        "base64url"
      ).toString("utf8")
    ) as RecoveryAuthorization;

    const now = Math.floor(Date.now() / 1000);

    if (
      authorization.purpose !==
        "password-recovery" ||
      authorization.userId !== userId ||
      authorization.sessionId !== sessionId
    ) {
      return null;
    }

    if (
      !Number.isSafeInteger(
        authorization.issuedAt
      ) ||
      !Number.isSafeInteger(
        authorization.expiresAt
      )
    ) {
      return null;
    }

    if (
      authorization.issuedAt > now ||
      authorization.expiresAt <= now ||
      authorization.expiresAt -
        authorization.issuedAt !==
        RECOVERY_MAX_AGE
    ) {
      return null;
    }

    if (
      typeof authorization.nonce !== "string" ||
      !/^[a-f0-9]{64}$/.test(
        authorization.nonce
      )
    ) {
      return null;
    }

    return authorization;

  } catch {
    return null;
  }
}

export function verifyRecoveryAuthorization(
  token: string | undefined,
  userId: string,
  sessionId: string
): boolean {
  return (
    readRecoveryAuthorization(
      token,
      userId,
      sessionId
    ) !== null
  );
}

export function getRecoveryConsumptionData(
  token: string | undefined,
  userId: string,
  sessionId: string
) {
  const authorization =
    readRecoveryAuthorization(
      token,
      userId,
      sessionId
    );

  if (!authorization) {
    return null;
  }

  const nonceHash = createHash("sha256")
    .update(authorization.nonce, "utf8")
    .digest("hex");

  return {
    nonceHash,
    userId: authorization.userId,
    sessionId: authorization.sessionId,
    expiresAt: new Date(
      authorization.expiresAt * 1000
    ).toISOString(),
  };
}

export function getRecoveryCookieOptions() {
  return {
    httpOnly: true,
    secure:
      process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge: RECOVERY_MAX_AGE,
  };
}