"use client";

import { useEffect, useRef, useState } from "react";

import {
  getNotificationSettings,
  saveNotificationSettings,
} from "@/lib/notifications/api";

import type {
  NotificationLanguage,
  NotificationSettings,
} from "@/lib/notifications/config";

import { notificationSettingsTranslations } from "@/lib/notifications/settings-translations";

export default function NotificationSettingsPanel({
  language,
}: {
  language: NotificationLanguage;
}) {
  const t = notificationSettingsTranslations[language];

  const [settings, setSettings] =
    useState<NotificationSettings | null>(null);

  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const [saved, setSaved] = useState(false);
  const [revision, setRevision] = useState(0);

  const owner = useRef("");
  const running = useRef(false);

  useEffect(() => {
    let active = true;

    getNotificationSettings()
      .then((data) => {
        if (active) {
          owner.current = data.owner;
          setSettings(data.settings);
        }
      })
      .catch(() => {
        if (active) setFailed(true);
      });

    return () => {
      active = false;
    };
  }, [revision]);

  function update<K extends keyof NotificationSettings>(
    key: K,
    value: NotificationSettings[K]
  ) {
    setSaved(false);

    setSettings((current) =>
      current ? { ...current, [key]: value } : current
    );
  }

  async function save() {
    if (!settings || running.current) return;

    running.current = true;
    setBusy(true);
    setFailed(false);
    setSaved(false);

    try {
      const result = await saveNotificationSettings({
        ...settings,
        push_enabled: false,
      }, owner.current);

      setSettings(result);
      setSaved(true);
    } catch {
      setFailed(true);
    } finally {
      running.current = false;
      setBusy(false);
    }
  }

  if (!settings) {
    return (
      <div className="rounded-xl border p-4">
        <p role={failed ? "alert" : "status"}>{failed ? t.failed : t.loading}</p>

        {failed && (
          <button
            type="button"
            onClick={() => {
              setFailed(false);
              setRevision((n) => n + 1);
            }}
            className="mobile-touch-target mt-3 text-emerald-700"
          >
            {t.retry}
          </button>
        )}
      </div>
    );
  }

  const options = [
    ["payment_reminders", t.payment],
    ["receipt_reminders", t.receipt],
    ["overdue_reminders", t.overdue],
    ["settlement_reminders", t.settlement],
  ] as const;

  const hours = Array.from({ length: 24 }, (_, i) => i);

  return (
    <section className="space-y-4 rounded-2xl border bg-white p-5">
      <h2 className="font-bold text-[#174D3B]">
        {t.title}
      </h2>

      <fieldset disabled={busy} className="space-y-4">
        {options.map(([key, label]) => (
          <label
            key={key}
            className="flex items-center justify-between gap-3 border-b pb-3"
          >
            <span className="text-sm">{label}</span>

            <input
              type="checkbox"
              checked={settings[key]}
              onChange={(e) => update(key, e.target.checked)}
              className="h-5 w-5 accent-emerald-700"
            />
          </label>
        ))}

        <div className="rounded-xl bg-gray-50 p-3">
          <div className="flex justify-between">
            <span className="text-sm">{t.push}</span>
            <input type="checkbox" checked={false} disabled />
          </div>

          <p className="mt-2 text-xs text-gray-500">
            {t.pushPending}
          </p>
        </div>

        {([
          ["reminder_hour", t.reminderHour],
          ["settlement_hour", t.settlementHour],
        ] as const).map(([key, label]) => (
          <label key={key} className="block space-y-2">
            <span className="text-sm font-medium">{label}</span>

            <select
              value={settings[key]}
              onChange={(e) => update(key, Number(e.target.value))}
              className="w-full rounded-xl border p-3"
            >
              {hours.map((hour) => (
                <option key={hour} value={hour}>
                  {String(hour).padStart(2, "0")}:00
                </option>
              ))}
            </select>
          </label>
        ))}

        <p className="text-xs text-gray-500">{t.timezone}</p>

        <label className="block space-y-2">
          <span className="text-sm font-medium">{t.language}</span>

          <select
            value={settings.language}
            onChange={(e) =>
              update("language", e.target.value as NotificationLanguage)
            }
            className="w-full rounded-xl border p-3"
          >
            <option value="zh">中文</option>
            <option value="en">English</option>
            <option value="ms">Bahasa Melayu</option>
          </select>
        </label>

        <button
          type="button"
          onClick={() => void save()}
          className="w-full rounded-xl bg-[#174D3B] p-3 font-semibold text-white disabled:opacity-50"
        >
          {busy ? t.saving : t.save}
        </button>
      </fieldset>

      {saved && (
        <p role="status" className="text-sm text-emerald-700">
          {t.saved}
        </p>
      )}

      {failed && (
        <p role="alert" className="text-sm text-red-600">
          {t.failed}
        </p>
      )}
    </section>
  );
}
