import "server-only";

import {
  createHmac,
  createHash,
  timingSafeEqual,
} from "node:crypto";

export const RECOVERY_REQUEST_COOKIE =
  "daily-account-recovery-request";

export const RECOVERY_REQUEST_MAX_AGE = 600;

export const RECOVERY_STORAGE_KEY =
  "daily-account-recovery";

type RecoveryRequest = {
  purpose: "password-recovery-request";
  emailHash: string;
  verifier: string;
  flowId: string;
  issuedAt: number;
  expiresAt: number;
};

function getSecret(): Buffer {
  const secret =
    process.env.PASSWORD_RECOVERY_SECRET;

  if (
    !secret ||
    !/^[a-f0-9]{64}$/i.test(secret)
  ) {
    throw new Error(
      "Invalid password recovery secret."
    );
  }

  return Buffer.from(secret, "hex");
}

function signPayload(payload: string): string {
  return createHmac("sha256", getSecret())
    .update("daily-account:recovery-request:v1:")
    .update(payload)
    .digest("base64url");
}

function hashEmail(email: string): string {
  return createHash("sha256")
    .update(email.trim().toLowerCase())
    .digest("hex");
}

function isValidFlowId(flowId: string): boolean {
  return /^[a-zA-Z0-9_-]{1,128}$/.test(flowId);
}

function isValidVerifier(verifier: string): boolean {
  try {
    const value = JSON.parse(verifier);

    return (
      typeof value === "string" &&
      /^[a-zA-Z0-9._~-]{43,128}\/recovery$/.test(
        value
      )
    );
  } catch {
    return false;
  }
}

export function createRecoveryRequest(
  email: string,
  verifier: string,
  flowId: string
): string {
  if (
    !email ||
    !isValidVerifier(verifier) ||
    !isValidFlowId(flowId)
  ) {
    throw new Error(
      "Invalid password recovery request."
    );
  }

  const now = Math.floor(Date.now() / 1000);

  const recoveryRequest: RecoveryRequest = {
    purpose: "password-recovery-request",
    emailHash: hashEmail(email),
    verifier,
    flowId,
    issuedAt: now,
    expiresAt:
      now + RECOVERY_REQUEST_MAX_AGE,
  };

  const payload = Buffer.from(
    JSON.stringify(recoveryRequest),
    "utf8"
  ).toString("base64url");

  return `${payload}.${signPayload(payload)}`;
}

export function verifyRecoveryRequest(
  token: string | undefined
): RecoveryRequest | null {
  if (!token || token.length > 4096) {
    return null;
  }

  try {
    const parts = token.split(".");

    if (parts.length !== 2) {
      return null;
    }

    const [payload, signature] = parts;

    if (
      !/^[a-zA-Z0-9_-]+$/.test(payload) ||
      !/^[a-zA-Z0-9_-]{43}$/.test(signature)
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

    const recoveryRequest = JSON.parse(
      Buffer.from(
        payload,
        "base64url"
      ).toString("utf8")
    ) as RecoveryRequest;

    const now = Math.floor(Date.now() / 1000);

    if (
      recoveryRequest.purpose !==
      "password-recovery-request"
    ) {
      return null;
    }

    if (
      typeof recoveryRequest.emailHash !==
        "string" ||
      !/^[a-f0-9]{64}$/.test(
        recoveryRequest.emailHash
      )
    ) {
      return null;
    }

    if (
      !Number.isSafeInteger(
        recoveryRequest.issuedAt
      ) ||
      !Number.isSafeInteger(
        recoveryRequest.expiresAt
      )
    ) {
      return null;
    }

    if (
      recoveryRequest.issuedAt > now ||
      recoveryRequest.expiresAt <= now ||
      recoveryRequest.expiresAt -
        recoveryRequest.issuedAt !==
        RECOVERY_REQUEST_MAX_AGE
    ) {
      return null;
    }

    if (
      typeof recoveryRequest.verifier !==
        "string" ||
      !isValidVerifier(
        recoveryRequest.verifier
      )
    ) {
      return null;
    }

    if (
      typeof recoveryRequest.flowId !==
        "string" ||
      !isValidFlowId(
        recoveryRequest.flowId
      )
    ) {
      return null;
    }

    return recoveryRequest;
  } catch {
    return null;
  }
}

export function matchesRecoveryEmail(
  recoveryRequest: RecoveryRequest,
  email: string | undefined
): boolean {
  if (!email) {
    return false;
  }

  const expected = Buffer.from(
    recoveryRequest.emailHash,
    "hex"
  );

  const received = Buffer.from(
    hashEmail(email),
    "hex"
  );

  return (
    expected.length === received.length &&
    timingSafeEqual(expected, received)
  );
}

export function matchesRecoveryFlow(
  recoveryRequest: RecoveryRequest,
  flowId: string | null
): boolean {
  return (
    flowId !== null &&
    isValidFlowId(flowId) &&
    recoveryRequest.flowId === flowId
  );
}

export function getRecoveryRequestCookieOptions() {
  return {
    httpOnly: true,
    secure:
      process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge: RECOVERY_REQUEST_MAX_AGE,
  };
}