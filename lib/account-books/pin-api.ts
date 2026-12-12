import { createClient } from "@/lib/supabase/client";

import {
  isBookPinStatus,
  type BookPinStatus,
} from "./pin-config";

export async function getBookPinStatus(
  bookId: string
): Promise<BookPinStatus> {
  const supabase = createClient();

  const { data, error } = await supabase.rpc(
    "get_book_pin_status",
    {
      p_book_id: bookId,
    }
  );

  if (error || !isBookPinStatus(data)) {
    throw new Error("PIN_REQUEST_FAILED");
  }

  return data;
}

type PinRequest =
  | {
      action: "setup" | "reset";
      bookId: string;
      pin: string;
      password: string;
    }
  | {
      action: "unlock";
      bookId: string;
      pin: string;
    }
  | {
      action: "change";
      bookId: string;
      currentPin: string;
      pin: string;
      password: string;
    }
  | {
      action: "lock";
      bookId: string;
    };

async function sendPinRequest(
  body: PinRequest
): Promise<void> {
  const response = await fetch("/api/book-pin", {
    method: "POST",
    credentials: "same-origin",
    cache: "no-store",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  const result = await response.json();

  if (!response.ok || result.success !== true) {
    throw new Error(
      typeof result.error === "string"
        ? result.error
        : "PIN_REQUEST_FAILED"
    );
  }
}

export function setupBookPin(
  bookId: string,
  pin: string,
  password: string
) {
  return sendPinRequest({
    action: "setup",
    bookId,
    pin,
    password,
  });
}

export function resetBookPin(
  bookId: string,
  pin: string,
  password: string
) {
  return sendPinRequest({
    action: "reset",
    bookId,
    pin,
    password,
  });
}

export function changeBookPin(
  bookId: string,
  currentPin: string,
  pin: string,
  password: string
) {
  return sendPinRequest({
    action: "change",
    bookId,
    currentPin,
    pin,
    password,
  });
}

export function unlockBookPin(
  bookId: string,
  pin: string
) {
  return sendPinRequest({
    action: "unlock",
    bookId,
    pin,
  });
}

export function lockBookPin(
  bookId: string
) {
  return sendPinRequest({
    action: "lock",
    bookId,
  });
}