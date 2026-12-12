import {
  isReauthPassword,
  verifyPinOwnerPassword,
} from "@/lib/account-books/pin-reauth";
import { prepareOwnerPinChange } from "@/lib/account-books/pin-owner";
import { isBookPinManagementEnabled } from "@/lib/account-books/pin-feature";
import type { NextRequest } from "next/server";
import { withPinConcurrency } from "@/lib/account-books/pin-concurrency";

import { getPinActor } from "@/lib/account-books/pin-auth";

import {
  isTrustedPinOrigin,
  readPinRequest,
  isPinUuid,
} from "@/lib/account-books/pin-request";

import {
  pinSuccess,
  pinFailure,
} from "@/lib/account-books/pin-response";

import {
  isBookPin,
} from "@/lib/account-books/pin-config";

import {
  hashBookPin,
  verifyBookPin,
} from "@/lib/account-books/pin-crypto";

import {
  getPinSettings,
  consumePinAttempt,
  savePinSettings,
  unlockPinSession,
  getPinLockVersion,
} from "@/lib/account-books/pin-server";

import {
  handlePinError,
} from "@/lib/account-books/pin-errors";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    if (!isTrustedPinOrigin(request)) {
      return pinFailure("BOOK_ACCESS_DENIED", 403);
    }

    const actor = await getPinActor();
    const body = await readPinRequest(request);

    if (!isPinUuid(body.bookId)) {
      return pinFailure("INVALID_REQUEST_BODY", 400);
    }

    const bookId = body.bookId;
    const action = body.action;

    if (
      (
        action === "setup" ||
        action === "change" ||
        action === "reset"
      ) &&
      !isBookPinManagementEnabled()
    ) {
      return pinFailure("BOOK_ACCESS_DENIED", 403);
    }

    if (
      action !== "setup" &&
      action !== "reset" &&
      action !== "change" &&
      action !== "unlock" &&
      action !== "lock"
    ) {
      return pinFailure("INVALID_REQUEST_BODY", 400);
    }

    const { data: role, error: roleError } =
      await actor.supabase.rpc(
        "get_book_role",
        { p_book_id: bookId }
      );

    if (roleError) {
      throw new Error("PIN_REQUEST_FAILED");
    }

    if (
      role !== "owner" &&
      role !== "manager" &&
      role !== "staff"
    ) {
      return pinFailure("BOOK_ACCESS_DENIED", 403);
    }

    if (action === "lock") {
      const { data, error } =
        await actor.supabase.rpc(
          "lock_book_pin_session",
          { p_book_id: bookId }
        );

      if (error || data !== true) {
        throw new Error("PIN_REQUEST_FAILED");
      }

      return pinSuccess();
    }

    if (!isBookPin(body.pin)) {
      return pinFailure("INVALID_PIN", 400);
    }

    if (
      (action === "setup" || action === "change" || action === "reset") &&
      role !== "owner"
    ) {
      return pinFailure("BOOK_ACCESS_DENIED", 403);
    }

    const lockVersion =
      action === "unlock"
        ? await getPinLockVersion(
            actor.userId,
            bookId,
            actor.sessionId
          )
        : 0;

    const settings = await getPinSettings(bookId);

    if (action === "setup" || action === "reset") {
      const prepared = await prepareOwnerPinChange(
        actor,
        bookId,
        action,
        body.pin,
        body.password
      );

      await prepared.commit();

      return pinSuccess({
        requiresUnlock: true,
      });
    }

    if (!settings) {
      return pinFailure("PIN_NOT_ENABLED", 409);
    }

    if (
      action === "change" &&
      !isBookPin(body.currentPin)
    ) {
      return pinFailure("INVALID_PIN", 400);
    }

    const allowed = await consumePinAttempt(
      actor.userId,
      bookId
    );

    if (!allowed) {
      return pinFailure("PIN_RATE_LIMIT", 429);
    }

    if (action === "change") {
      if (!isReauthPassword(body.password)) {
        return pinFailure("REAUTH_REQUIRED", 403);
      }

      const verified = await verifyPinOwnerPassword(
        actor.userId,
        body.password
      );

      if (!verified) {
        return pinFailure("REAUTH_FAILED", 403);
      }

      const currentPin = body.currentPin;

      if (!isBookPin(currentPin)) {
        return pinFailure("INVALID_PIN", 400);
      }

      const valid = await withPinConcurrency(() => verifyBookPin(currentPin, settings.hash));

      if (!valid) {
        return pinFailure("INCORRECT_PIN", 403);
      }

      const newHash = await withPinConcurrency(() => hashBookPin(body.pin as string));

      await savePinSettings(
        actor.userId,
        bookId,
        newHash,
        settings.version
      );

      return pinSuccess({
        requiresUnlock: true,
      });
    }

    const submittedPin = body.pin;

    if (!isBookPin(submittedPin)) {
      return pinFailure("INVALID_PIN", 400);
    }

    const valid = await withPinConcurrency(
      () => verifyBookPin(submittedPin, settings.hash)
    );

    if (!valid) {
      return pinFailure("INCORRECT_PIN", 403);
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
      return pinFailure("BOOK_ACCESS_DENIED", 403);
    }

    return pinSuccess({
      status: "unlocked",
    });

  } catch (error) {
    return handlePinError(error);
  }
}

export async function GET() {
  try {
    await getPinActor();

    return pinSuccess({
      managementEnabled: isBookPinManagementEnabled(),
    });
  } catch (error) {
    return handlePinError(error);
  }
}