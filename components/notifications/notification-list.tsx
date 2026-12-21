"use client";

import { createClient } from "@/lib/supabase/client";
import { useEffect, useRef, useState } from "react";

import {
  getNotifications,
  markNotificationRead,
  markAllNotificationsRead,
} from "@/lib/notifications/api";

import {
  NOTIFICATION_PAGE_SIZE,
  type NotificationLanguage,
  type UserNotification,
} from "@/lib/notifications/config";

import { notificationTranslations } from "@/lib/notifications/translations";

import NotificationCard from "./notification-card";

export default function NotificationList({
  language,
}: {
  language: NotificationLanguage;
}) {
  const t = notificationTranslations[language];

  const [items, setItems] = useState<UserNotification[]>([]);
  const [page, setPage] = useState(0);
  const [revision, setRevision] = useState(0);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);

  const account = useRef<string | null>(null);
  const running = useRef(false);

  function refresh() {
    setItems([]);
    setLoading(true);
    setFailed(false);
    setRevision((n) => n + 1);
  }

  useEffect(() => {
    let active = true;
    let request = 0;

    async function load() {
      const current = ++request;

      if (!navigator.onLine || document.hidden) {
        setItems([]);
        setLoading(true);
        return;
      }

      try {
        const data = await getNotifications(page);

        if (!active || current !== request) return;

        setItems(data);
        setFailed(false);
        setLoading(false);
      } catch {
        if (!active || current !== request) return;

        setItems([]);
        setFailed(true);
        setLoading(false);
      }
    }

    function hide() {
      request++;
      setItems([]);
      setLoading(true);
    }

    function visibility() {
      if (document.hidden) hide();
      else void load();
    }

    const { data: listener } = createClient().auth.onAuthStateChange((event, session) => {
      if (!active) return;
      const next = session?.user.id ?? null;
      if (event === "INITIAL_SESSION") account.current = next;
      if (event === "SIGNED_IN" && next === account.current) return;
      if (event === "SIGNED_OUT" || event === "SIGNED_IN") {
        account.current = next;
        hide();
        setPage(0);
        if (event === "SIGNED_IN") setRevision(n => n + 1);
      }
    });

    void load();

    const timer = window.setInterval(load, 30000);

    window.addEventListener("focus", load);
    window.addEventListener("online", load);
    window.addEventListener("offline", hide);
    document.addEventListener("visibilitychange", visibility);

    return () => {
      active = false;
      listener.subscription.unsubscribe();
      window.clearInterval(timer);
      window.removeEventListener("focus", load);
      window.removeEventListener("online", load);
      window.removeEventListener("offline", hide);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, [page, revision]);

  async function markRead(id?: string) {
    if (running.current) return;

    running.current = true;
    setBusy(true);

    try {
      if (id) {
        await markNotificationRead(id);
      } else {
        await markAllNotificationsRead();
      }

      refresh();

      window.dispatchEvent(
        new Event("daily-account-notifications-changed")
      );
    } catch {
      setFailed(true);
    } finally {
      running.current = false;
      setBusy(false);
    }
  }

  function changePage(next: number) {
    setItems([]);
    setLoading(true);
    setFailed(false);
    setPage(next);
  }

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-bold text-[#174D3B]">
          {t.title}
        </h2>

        <div className="flex gap-4">
          <button
            type="button"
            disabled={busy || loading}
            onClick={refresh}
            className="text-sm text-gray-600"
          >
            {t.refresh}
          </button>

          <button
            type="button"
            disabled={busy || loading}
            onClick={() => void markRead()}
            className="text-sm font-medium text-emerald-700"
          >
            {t.markAllRead}
          </button>
        </div>
      </div>

      {failed && (
        <p role="alert" className="text-sm text-red-600">
          {t.failed}
        </p>
      )}

      {loading ? (
        <p className="py-8 text-center text-gray-500">
          {t.loading}
        </p>
      ) : !failed && items.length === 0 ? (
        <p className="py-8 text-center text-gray-500">
          {t.empty}
        </p>
      ) : (
        items.map((item) => (
          <NotificationCard
            key={item.id}
            notification={item}
            language={language}
            busy={busy}
            onRead={() => void markRead(item.id)}
          />
        ))
      )}

      <div className="flex justify-between">
        <button
          type="button"
          disabled={page === 0 || loading || busy}
          onClick={() => changePage(page - 1)}
          className="rounded-lg border px-4 py-2 text-sm disabled:opacity-40"
        >
          {t.previous}
        </button>

        <button
          type="button"
          disabled={
            loading || busy || failed ||
            items.length < NOTIFICATION_PAGE_SIZE ||
            page >= 1000
          }
          onClick={() => changePage(page + 1)}
          className="rounded-lg border px-4 py-2 text-sm disabled:opacity-40"
        >
          {t.next}
        </button>
      </div>
    </section>
  );
}
