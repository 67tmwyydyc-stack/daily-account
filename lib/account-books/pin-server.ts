import { createAdminClient } from "@/lib/supabase/admin";

export async function getPinSettings(bookId: string) {
  const admin = createAdminClient();

  const { data, error } = await admin
    .from("account_book_pin_settings")
    .select("pin_hash,pin_version")
    .eq("book_id", bookId)
    .maybeSingle();

  if (error) {
    throw new Error("PIN_REQUEST_FAILED");
  }

  if (!data) return null;

  if (
    typeof data.pin_hash !== "string" ||
    !Number.isSafeInteger(data.pin_version) ||
    data.pin_version < 1
  ) {
    throw new Error("PIN_REQUEST_FAILED");
  }

  return {
    hash: data.pin_hash as string,
    version: data.pin_version as number,
  };
}

export async function consumePinAttempt(
  userId: string,
  bookId: string
): Promise<boolean> {
  const admin = createAdminClient();

  const { data, error } = await admin.rpc(
    "consume_book_pin_attempt",
    {
      p_user_id: userId,
      p_book_id: bookId,
    }
  );

  if (error) {
    throw new Error("PIN_REQUEST_FAILED");
  }

  return data === true;
}

export async function savePinSettings(
  userId: string,
  bookId: string,
  hash: string,
  expectedVersion: number | null
) {
  const admin = createAdminClient();

  const { data, error } = await admin.rpc(
    "save_book_pin",
    {
      p_user_id: userId,
      p_book_id: bookId,
      p_pin_hash: hash,
      p_expected_version: expectedVersion,
    }
  );

  if (error) {
    if (error.message === "PIN_VERSION_CHANGED") {
      throw new Error("PIN_VERSION_CHANGED");
    }

    if (error.message === "BOOK_ACCESS_DENIED") {
      throw new Error("BOOK_ACCESS_DENIED");
    }

    throw new Error("PIN_REQUEST_FAILED");
  }

  if (!Number.isSafeInteger(data) || data < 1) {
    throw new Error("PIN_REQUEST_FAILED");
  }

  return data as number;
}

export async function getPinLockVersion(
  userId: string,
  bookId: string,
  sessionId: string
): Promise<number> {
  const admin = createAdminClient();

  const { data, error } = await admin.rpc(
    "get_book_pin_lock_version",
    {
      p_user_id: userId,
      p_book_id: bookId,
      p_session_id: sessionId,
    }
  );

  if (
    error ||
    !Number.isSafeInteger(data) ||
    data < 0
  ) {
    throw new Error("PIN_REQUEST_FAILED");
  }

  return data as number;
}

export async function unlockPinSession(
  userId: string,
  bookId: string,
  sessionId: string,
  version: number,
  hash: string,
  lockVersion: number
): Promise<boolean> {
  const admin = createAdminClient();

  const { data, error } = await admin.rpc(
    "unlock_book_pin_session_secure",
    {
      p_user_id: userId,
      p_book_id: bookId,
      p_session_id: sessionId,
      p_expected_version: version,
      p_expected_hash: hash,
      p_expected_lock_version: lockVersion,
    }
  );

  if (error) {
    throw new Error("PIN_REQUEST_FAILED");
  }

  return data === true;
}