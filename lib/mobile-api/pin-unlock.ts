import "server-only";

import { requireMobileBookRole } from "./book-role";
import { requireMobileBookAccess } from "./book-access";
import { requireKeys, requireId } from "./mutation-request";

import { isBookPin } from "@/lib/account-books/pin-config";
import { verifyBookPin } from "@/lib/account-books/pin-crypto";
import { withPinConcurrency } from "@/lib/account-books/pin-concurrency";

import {
  getPinSettings,
  getPinLockVersion,
  consumePinAttempt,
  unlockPinSession,
} from "@/lib/account-books/pin-server";

export async function unlockMobileBook(
  request: Request,
  body: Record<string, unknown>
) {
  requireKeys(body, ["bookId", "pin"]);

  const bookId = requireId(body.bookId);
  const pin = body.pin;

  if (!isBookPin(pin)) {
    throw new Error("INVALID_PIN");
  }

  const actor = await requireMobileBookRole(
    request,
    bookId
  );

  const lockVersion = await getPinLockVersion(
    actor.userId,
    bookId,
    actor.sessionId
  );

  const settings = await getPinSettings(bookId);

  if (!settings) {
    throw new Error("PIN_NOT_ENABLED");
  }

  const allowed = await consumePinAttempt(
    actor.userId,
    bookId
  );

  if (!allowed) {
    throw new Error("PIN_RATE_LIMIT");
  }

  const valid = await withPinConcurrency(
    () => verifyBookPin(pin, settings.hash)
  );

  if (!valid) {
    throw new Error("INCORRECT_PIN");
  }

  const latest = await requireMobileBookRole(
    request,
    bookId
  );

  if (
    latest.userId !== actor.userId ||
    latest.sessionId !== actor.sessionId ||
    latest.role !== actor.role
  ) {
    throw new Error("BOOK_ACCESS_DENIED");
  }

  const unlocked = await unlockPinSession(
    actor.userId,
    bookId,
    actor.sessionId,
    settings.version,
    settings.hash,
    lockVersion
  );

  if (!unlocked) {
    throw new Error("BOOK_ACCESS_DENIED");
  }

  const verified = await requireMobileBookAccess(
    request,
    bookId
  );

  if (
    verified.userId !== actor.userId ||
    verified.sessionId !== actor.sessionId ||
    verified.role !== actor.role
  ) {
    throw new Error("BOOK_ACCESS_DENIED");
  }

  return {
    bookId,
    access: "unlocked",
    role: verified.role,
  };
}