import { withPinConcurrency } from "./pin-concurrency";
import { isBookPin } from "./pin-config";
import { hashBookPin } from "./pin-crypto";

import {
  getPinSettings,
  savePinSettings,
} from "./pin-server";

import {
  isReauthPassword,
  verifyPinOwnerPassword,
} from "./pin-reauth";

import { getPinActor } from "./pin-auth";

type OwnerPinAction = "setup" | "reset";

export async function prepareOwnerPinChange(
  actor: Awaited<ReturnType<typeof getPinActor>>,
  bookId: string,
  action: OwnerPinAction,
  pin: unknown,
  password: unknown
) {
  if (!isBookPin(pin)) {
    throw new Error("INVALID_PIN");
  }

  if (!isReauthPassword(password)) {
    throw new Error("REAUTH_REQUIRED");
  }

  const { data: role, error } =
    await actor.supabase.rpc(
      "get_book_role",
      { p_book_id: bookId }
    );

  if (error || role !== "owner") {
    throw new Error("BOOK_ACCESS_DENIED");
  }

  const { data: book, error: bookError } =
    await actor.supabase
      .from("account_books")
      .select("id,book_type,is_archived")
      .eq("id", bookId)
      .maybeSingle();

  if (
    bookError ||
    !book ||
    book.is_archived !== false ||
    (
      book.book_type !== "restaurant" &&
      book.book_type !== "business"
    )
  ) {
    throw new Error("BOOK_ACCESS_DENIED");
  }

  const settings = await getPinSettings(bookId);

  if (action === "setup" && settings) {
    throw new Error("PIN_ALREADY_ENABLED");
  }

  if (action === "reset" && !settings) {
    throw new Error("PIN_NOT_ENABLED");
  }

  const verified = await verifyPinOwnerPassword(
    actor.userId,
    password
  );

  if (!verified) {
    throw new Error("REAUTH_FAILED");
  }

  const hash = await withPinConcurrency(() => hashBookPin(pin));

  return {
    async commit() {
      return savePinSettings(
        actor.userId,
        bookId,
        hash,
        settings?.version ?? null
      );
    },
  };
}