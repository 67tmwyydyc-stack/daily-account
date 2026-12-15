"use client";

import Link from "next/link";
import { useLanguage } from "@/lib/language";
import { Bell, ArrowLeft } from "lucide-react";
import { useEffect, useState } from "react";

import { createClient } from "@/lib/supabase/client";
import { NOTIFICATION_FEATURES } from "@/lib/notifications/features";

import type {
  NotificationLanguage,
} from "@/lib/notifications/config";

import { notificationTranslations } from "@/lib/notifications/translations";
import { notificationSettingsTranslations } from "@/lib/notifications/settings-translations";

import NotificationList from "./notification-list";
import NotificationSettingsPanel from "./notification-settings-panel";
import NotificationDeviceManager from "./notification-device-manager";

export default function NotificationCenter({
  userId,
}: {
  userId: string;
}) {
  const { language, setLanguage } = useLanguage();

  const [tab, setTab] =
    useState<"history" | "settings">("history");

  const [authorized, setAuthorized] = useState(true);

  useEffect(() => {
    const supabase = createClient();

    const { data } = supabase.auth.onAuthStateChange(
      (event, session) => {
        if (
          event === "SIGNED_OUT" ||
          !session ||
          session.user.id !== userId
        ) {
          setAuthorized(false);
        }
      }
    );

    return () => data.subscription.unsubscribe();
  }, [userId]);

  const t = notificationTranslations[language];
  const s = notificationSettingsTranslations[language];

  if (
    !authorized ||
    !NOTIFICATION_FEATURES.notificationCenter
  ) {
    return null;
  }

  return (
    <main className="mx-auto max-w-3xl space-y-5 p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/dashboard"
          className="flex items-center gap-2 text-sm text-gray-600"
        >
          <ArrowLeft size={16} />
          {s.back}
        </Link>

        <select
          aria-label={s.language}
          value={language}
          onChange={(e) =>
            setLanguage(e.target.value as NotificationLanguage)
          }
          className="rounded-lg border bg-white p-2 text-sm"
        >
          <option value="zh">中文</option>
          <option value="en">English</option>
          <option value="ms">Bahasa Melayu</option>
        </select>
      </div>

      <header className="flex items-center gap-3">
        <div className="rounded-xl bg-emerald-100 p-3 text-[#174D3B]">
          <Bell size={24} />
        </div>

        <h1 className="text-2xl font-bold text-[#174D3B]">
          {t.title}
        </h1>
      </header>

      <div className="grid grid-cols-2 gap-2 rounded-xl bg-gray-100 p-1">
        <button
          type="button"
          onClick={() => setTab("history")}
          className={`rounded-lg p-3 text-sm font-medium ${
            tab === "history"
              ? "bg-white text-[#174D3B] shadow-sm"
              : "text-gray-600"
          }`}
        >
          {t.title}
        </button>

        <button
          type="button"
          onClick={() => setTab("settings")}
          className={`rounded-lg p-3 text-sm font-medium ${
            tab === "settings"
              ? "bg-white text-[#174D3B] shadow-sm"
              : "text-gray-600"
          }`}
        >
          {t.settings}
        </button>
      </div>

      {tab === "history" ? (
        <NotificationList
          key={userId}
          language={language}
        />
      ) : (
        <>
          <NotificationSettingsPanel
            key={userId}
            language={language}
          />

          <NotificationDeviceManager
            key={`devices-${userId}`}
            language={language}
          />
        </>
      )}
    </main>
  );
}
