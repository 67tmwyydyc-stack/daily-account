"use client";

import { useRef, useState } from "react";
import { LockKeyhole } from "lucide-react";

import {
  lockBookPin,
} from "@/lib/account-books/pin-api";

import {
  pinScreenTranslations,
} from "@/lib/account-books/pin-screen-translations";

type Props = {
  bookId: string;
  language: "zh" | "en" | "ms";
  onLocked: () => void;
};

export default function BookPinLockButton({
  bookId,
  language,
  onLocked,
}: Props) {
  const t = pinScreenTranslations[language];

  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  const running = useRef(false);

  async function handleLock() {
    if (running.current) return;

    running.current = true;
    setBusy(true);
    setFailed(false);

    try {
      await lockBookPin(bookId);
      onLocked();
    } catch {
      setFailed(true);
    } finally {
      running.current = false;
      setBusy(false);
    }
  }

  return (
    <div>
      <button
        type="button"
        disabled={busy}
        onClick={handleLock}
        className="inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium disabled:opacity-50"
      >
        <LockKeyhole size={16} />
        {t.lock}
      </button>

      {failed && (
        <p
          role="alert"
          className="mt-2 text-sm text-red-700"
        >
          {t.failed}
        </p>
      )}
    </div>
  );
}