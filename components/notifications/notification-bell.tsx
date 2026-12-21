"use client";

import Link from "next/link";
import { Bell } from "lucide-react";
import { useEffect, useState } from "react";

import { createClient } from "@/lib/supabase/client";
import { getUnreadNotificationCount } from "@/lib/notifications/api";
import { NOTIFICATION_FEATURES } from "@/lib/notifications/features";
import { notificationTranslations } from "@/lib/notifications/translations";

import type {
  NotificationLanguage,
} from "@/lib/notifications/config";

export default function NotificationBell({
  language,
}: {
  language: NotificationLanguage;
}) {
  const [count, setCount] = useState(0);
  const t = notificationTranslations[language];

  useEffect(() => {
    if (!NOTIFICATION_FEATURES.notificationCenter) return;

    let active = true;
    let request = 0;

    async function refresh() {
      const current = ++request;

      if (!navigator.onLine || document.hidden) {
        setCount(0);
        return;
      }

      try {
        const next = await getUnreadNotificationCount();

        if (active && current === request) {
          setCount(next);
        }
      } catch {
        if (active && current === request) {
          setCount(0);
        }
      }
    }

    function clear() {
      request++;
      setCount(0);
    }

    const supabase = createClient();

    const { data: authListener } =
      supabase.auth.onAuthStateChange((event) => {
        if (event === "SIGNED_OUT" || event === "SIGNED_IN") clear();
        if (event === "SIGNED_IN") window.setTimeout(() => {
          if (active) void refresh();
        }, 0);
      });

    void refresh();

    const timer = window.setInterval(refresh, 60000);

    window.addEventListener("focus", refresh);
    window.addEventListener("online", refresh);
    window.addEventListener("offline", clear);

    window.addEventListener(
      "daily-account-notifications-changed",
      refresh
    );

    document.addEventListener(
      "visibilitychange",
      refresh
    );

    return () => {
      active = false;
      window.clearInterval(timer);
      authListener.subscription.unsubscribe();

      window.removeEventListener("focus", refresh);
      window.removeEventListener("online", refresh);
      window.removeEventListener("offline", clear);

      window.removeEventListener(
        "daily-account-notifications-changed",
        refresh
      );

      document.removeEventListener(
        "visibilitychange",
        refresh
      );
    };
  }, []);

  if (!NOTIFICATION_FEATURES.notificationCenter) {
    return null;
  }

  return (
    <Link
      href="/notifications"
      aria-label={`${t.title}: ${count} ${t.unread}`}
      className="relative inline-flex h-11 w-11 items-center justify-center rounded-xl border border-gray-200 bg-white text-[#174D3B]"
    >
      <Bell size={21} />

      {count > 0 && (
        <span className="absolute -right-1 -top-1 min-w-5 rounded-full bg-red-600 px-1 text-center text-xs font-bold leading-5 text-white">
          {count > 99 ? "99+" : count}
        </span>
      )}
    </Link>
  );
}
