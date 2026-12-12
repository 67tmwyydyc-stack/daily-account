"use client";

import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";

import PinInput from "./pin-input";

import {
  setupBookPin,
  resetBookPin,
  changeBookPin,
} from "@/lib/account-books/pin-api";

import {
  isBookPin,
} from "@/lib/account-books/pin-config";

import {
  pinOwnerTranslations,
} from "@/lib/account-books/pin-owner-translations";

import {
  pinScreenTranslations,
} from "@/lib/account-books/pin-screen-translations";

type Mode = "setup" | "change" | "reset";

type Props = {
  bookId: string;
  enabled: boolean;
  language: "zh" | "en" | "ms";
  onSaved: () => void;
};

const extra = {
  zh: {
    title: "账本安全",
    change: "修改 PIN",
    current: "目前的 PIN",
    enabled: "PIN 保护已开启",
    disabled: "PIN 保护未开启",
  },
  en: {
    title: "Book security",
    change: "Change PIN",
    current: "Current PIN",
    enabled: "PIN protection enabled",
    disabled: "PIN protection disabled",
  },
  ms: {
    title: "Keselamatan buku",
    change: "Tukar PIN",
    current: "PIN semasa",
    enabled: "Perlindungan PIN aktif",
    disabled: "Perlindungan PIN tidak aktif",
  },
} as const;

export default function BookPinSettings({
  bookId,
  enabled,
  language,
  onSaved,
}: Props) {
  const t = pinOwnerTranslations[language];
  const e = extra[language];
  const screen = pinScreenTranslations[language];

  const [mode, setMode] = useState<Mode | null>(null);
  const [pin, setPin] = useState("");
  const [confirm, setConfirm] = useState("");
  const [currentPin, setCurrentPin] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const running = useRef(false);

  const [managementEnabled, setManagementEnabled] =
    useState(false);

  useEffect(() => {
    const controller = new AbortController();

    async function loadAvailability() {
      try {
        const response = await fetch("/api/book-pin", {
          method: "GET",
          credentials: "same-origin",
          cache: "no-store",
          signal: controller.signal,
        });

        const result = await response.json();

        if (!controller.signal.aborted) {
          setManagementEnabled(
            response.ok &&
            result.success === true &&
            result.managementEnabled === true
          );
        }
      } catch {
        if (!controller.signal.aborted) {
          setManagementEnabled(false);
        }
      }
    }

    void loadAvailability();

    return () => controller.abort();
  }, []);

  function clearFields() {
    setPin("");
    setConfirm("");
    setCurrentPin("");
    setPassword("");
  }

  function open(next: Mode | null) {
    if (running.current) return;

    clearFields();
    setMessage("");
    setMode(next);
  }

  async function submit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (
      running.current ||
      !mode ||
      !isBookPin(pin)
    ) {
      return;
    }

    if (pin !== confirm) {
      setMessage(t.mismatch);
      return;
    }

    if (
      mode === "change" &&
      !isBookPin(currentPin)
    ) {
      return;
    }

    if (!password) {
      setMessage(t.reauthRequired);
      return;
    }

    running.current = true;
    setBusy(true);
    setMessage("");

    try {
      if (mode === "setup") {
        await setupBookPin(bookId, pin, password);
      } else if (mode === "reset") {
        await resetBookPin(bookId, pin, password);
      } else {
        await changeBookPin(
          bookId,
          currentPin,
          pin,
          password
        );
      }

      clearFields();
      setMode(null);
      setMessage(t.success);
      onSaved();

    } catch (error) {
      const code =
        error instanceof Error
          ? error.message
          : "";

      if (code === "REAUTH_FAILED") {
        setMessage(t.reauthFailed);
      } else if (code === "REAUTH_REQUIRED") {
        setMessage(t.reauthRequired);
      } else if (code === "PIN_RATE_LIMIT") {
        setMessage(t.rateLimited);
      } else if (code === "INCORRECT_PIN") {
        setMessage(screen.incorrect);
      } else {
        setMessage(t.failed);
      }

      clearFields();

    } finally {
      running.current = false;
      setBusy(false);
    }
  }

  if (!managementEnabled) {
    return null;
  }

  const buttonClass =
    "rounded-lg border px-3 py-2 text-sm font-medium disabled:opacity-50";

  return (
    <section className="space-y-4 rounded-2xl border bg-white p-5 text-gray-900">

      <h3 className="font-semibold">
        {e.title}
      </h3>

      <p className="text-sm text-gray-600">
        {enabled ? e.enabled : e.disabled}
      </p>

      <div className="flex flex-wrap gap-2">
        {!enabled ? (
          <button
            type="button"
            disabled={busy}
            onClick={() => open("setup")}
            className={buttonClass}
          >
            {t.setup}
          </button>
        ) : (
          <>
            <button
              type="button"
              disabled={busy}
              onClick={() => open("change")}
              className={buttonClass}
            >
              {e.change}
            </button>

            <button
              type="button"
              disabled={busy}
              onClick={() => open("reset")}
              className={buttonClass}
            >
              {t.reset}
            </button>
          </>
        )}
      </div>

      {mode && (
        <form
          onSubmit={submit}
          className="space-y-4 border-t pt-4"
        >
          {mode === "change" && (
            <PinInput
              label={e.current}
              value={currentPin}
              onChange={setCurrentPin}
              disabled={busy}
            />
          )}

            <label className="block space-y-2">
              <span className="text-sm font-medium">
                {t.password}
              </span>

              <input
                type="password"
                autoComplete="current-password"
                maxLength={1024}
                required
                disabled={busy}
                value={password}
                onChange={(event) =>
                  setPassword(event.target.value)
                }
                className="w-full rounded-xl border px-4 py-3"
              />

              <span className="block text-xs text-gray-500">
                {t.passwordHint}
              </span>
            </label>

          <PinInput
            label={t.newPin}
            value={pin}
            onChange={setPin}
            disabled={busy}
          />

          <PinInput
            label={t.confirmPin}
            value={confirm}
            onChange={setConfirm}
            disabled={busy}
          />

          <p className="text-sm text-gray-600">
            {t.resetWarning}
          </p>

          <div className="flex gap-2">
            <button
              type="submit"
              disabled={busy}
              className="rounded-lg bg-[#174D3B] px-4 py-2 text-white disabled:opacity-50"
            >
              {t.save}
            </button>

            <button
              type="button"
              disabled={busy}
              onClick={() => open(null)}
              className={buttonClass}
            >
              {t.cancel}
            </button>
          </div>
        </form>
      )}

      {message && (
        <p role="status" className="text-sm">
          {message}
        </p>
      )}

    </section>
  );
}