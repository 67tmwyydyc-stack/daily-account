"use client";

import {
  useRef,
  useState,
  type FormEvent,
} from "react";

import Link from "next/link";
import { LockKeyhole } from "lucide-react";

import PinInput from "./pin-input";

import {
  unlockBookPin,
} from "@/lib/account-books/pin-api";

import {
  isBookPin,
} from "@/lib/account-books/pin-config";

import {
  pinScreenTranslations,
} from "@/lib/account-books/pin-screen-translations";

type Props = {
  bookId: string;
  bookName: string;
  language: "zh" | "en" | "ms";
  onUnlocked: () => void;
};

export default function BookPinScreen({
  bookId,
  bookName,
  language,
  onUnlocked,
}: Props) {
  const t = pinScreenTranslations[language];

  const [pin, setPin] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const running = useRef(false);

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (running.current || !isBookPin(pin)) {
      return;
    }

    running.current = true;
    setBusy(true);
    setError("");

    try {
      await unlockBookPin(bookId, pin);

      setPin("");
      onUnlocked();

    } catch (cause) {
      const code =
        cause instanceof Error
          ? cause.message
          : "";

      setPin("");

      if (code === "INCORRECT_PIN") {
        setError(t.incorrect);
      } else if (code === "PIN_RATE_LIMIT") {
        setError(t.rateLimited);
      } else if (
        code === "BOOK_ACCESS_DENIED"
      ) {
        setError(t.denied);
      } else {
        setError(t.failed);
      }
    } finally {
      running.current = false;
      setBusy(false);
    }
  }

  return (
    <section className="mx-auto my-8 w-full max-w-md rounded-2xl border bg-white p-6 text-gray-900 shadow-sm">

      <div className="mb-6 text-center">

        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#E4EEE5] text-[#174D3B]">
          <LockKeyhole size={30} />
        </div>

        <h2 className="break-words text-xl font-semibold">
          {bookName}
        </h2>

        <p className="mt-2 font-medium">
          {t.title}
        </p>

        <p className="mt-1 text-sm text-gray-500">
          {t.description}
        </p>

      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-4"
      >
        <PinInput
          label={t.pin}
          value={pin}
          onChange={setPin}
          disabled={busy}
        />

        {error && (
          <p
            role="alert"
            className="rounded-lg bg-red-50 p-3 text-sm text-red-700"
          >
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={busy || !isBookPin(pin)}
          className="w-full rounded-xl bg-[#174D3B] px-4 py-3 font-medium text-white disabled:opacity-50"
        >
          {busy ? t.unlocking : t.unlock}
        </button>

      </form>

      <Link
        href="/account-books"
        prefetch={false}
        className="mt-5 block text-center text-sm text-gray-600 hover:underline"
      >
        {t.back}
      </Link>

    </section>
  );
}