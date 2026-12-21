"use client";

import {
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

import BookPinScreen from "./book-pin-screen";
import BookPinSettings from "./book-pin-settings";
import BookPinLockButton from "./book-pin-lock-button";

import {
  getBookPinStatus,
} from "@/lib/account-books/pin-api";

import type {
  BookPinStatus,
} from "@/lib/account-books/pin-config";

import {
  pinScreenTranslations,
} from "@/lib/account-books/pin-screen-translations";

type Props = {
  bookId: string;
  bookName: string;
  language: "zh" | "en" | "ms";
  owner: boolean;
  showSettings?: boolean;
  children: ReactNode;
};

type Status =
  | BookPinStatus
  | "checking"
  | "unavailable";

export default function BookPinGuard({
  bookId,
  bookName,
  language,
  owner,
  showSettings = false,
  children,
}: Props) {
  const t = pinScreenTranslations[language];

  const [status, setStatus] =
    useState<Status>("checking");

  const [revision, setRevision] = useState(0);

  const requestGeneration = useRef(0);

  function refresh() {
    requestGeneration.current++;
    setStatus("checking");
    setRevision((value) => value + 1);
  }

  useEffect(() => {
    let disposed = false;
    const effectGeneration = requestGeneration.current;
    let latestRequest = 0;

    async function check() {
      if (disposed || effectGeneration !== requestGeneration.current) {
        return;
      }

      const current = requestGeneration.current;
      const requestId = ++latestRequest;

      try {
        const next = await getBookPinStatus(bookId);

        if (
          !disposed &&
          current === requestGeneration.current && requestId === latestRequest
        ) {
          setStatus(next);
        }
      } catch {
        if (
          !disposed &&
          current === requestGeneration.current && requestId === latestRequest
        ) {
          setStatus("unavailable");
        }
      }
    }

    function offline() {
      latestRequest++;
      setStatus("unavailable");
    }

    function visible() {
      if (document.visibilityState === "visible") {
        void check();
      }
    }

    void check();

    const timer = window.setInterval(
      visible,
      15000
    );

    window.addEventListener("focus", visible);
    window.addEventListener("offline", offline);
    window.addEventListener("online", visible);

    document.addEventListener(
      "visibilitychange",
      visible
    );

    return () => {
      disposed = true;

      window.clearInterval(timer);

      window.removeEventListener("focus", visible);
      window.removeEventListener("offline", offline);
      window.removeEventListener("online", visible);

      document.removeEventListener(
        "visibilitychange",
        visible
      );
    };
  }, [bookId, revision]);

  if (status === "checking") {
    return (
      <p role="status" className="p-6 text-sm">
        {t.unlocking}
      </p>
    );
  }

  if (status === "denied") {
    return (
      <p role="alert" className="p-6 text-sm">
        {t.denied}
      </p>
    );
  }

  if (status === "unavailable") {
    return (
      <div className="space-y-3 p-6">
        <p role="alert">{t.failed}</p>

        <button
          type="button"
          onClick={refresh}
          className="rounded-lg border px-4 py-2"
        >
          {t.unlock}
        </button>
      </div>
    );
  }

  if (status === "locked") {
    return (
      <div className="space-y-4">
        <BookPinScreen
          bookId={bookId}
          bookName={bookName}
          language={language}
          onUnlocked={refresh}
        />

        {owner && showSettings && (
          <BookPinSettings
            bookId={bookId}
            enabled={true}
            language={language}
            onSaved={refresh}
          />
        )}
      </div>
    );
  }

  return (
    <div className="space-y-4">

      {status === "unlocked" && (
        <BookPinLockButton
          bookId={bookId}
          language={language}
          onLocked={refresh}
        />
      )}

      {owner && showSettings && (
        <BookPinSettings
          bookId={bookId}
          enabled={status === "unlocked"}
          language={language}
          onSaved={refresh}
        />
      )}

      {children}

    </div>
  );
}