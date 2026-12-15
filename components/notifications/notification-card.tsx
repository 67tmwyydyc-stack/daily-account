"use client";

import Link from "next/link";
import {
  Bell,
  CalendarMinus,
  CalendarPlus,
  AlertCircle,
  ClipboardCheck,
} from "lucide-react";

import type {
  NotificationLanguage,
  UserNotification,
} from "@/lib/notifications/config";

import { notificationTranslations } from "@/lib/notifications/translations";

import {
  getNotificationMessage,
  getNotificationDate,
  getNotificationHref,
} from "@/lib/notifications/helpers";

type Props = {
  notification: UserNotification;
  language: NotificationLanguage;
  busy: boolean;
  onRead: () => void;
};

export default function NotificationCard({
  notification,
  language,
  busy,
  onRead,
}: Props) {
  const t = notificationTranslations[language];
  const unread = !notification.read_at;
  const href = getNotificationHref(notification);

  const icons = {
    payment_due: CalendarMinus,
    receipt_due: CalendarPlus,
    payment_overdue: AlertCircle,
    receipt_overdue: AlertCircle,
    settlement_reminder: ClipboardCheck,
    system: Bell,
  };

  const Icon = icons[notification.notification_type] ?? Bell;

  return (
    <article className={`rounded-xl border p-4 ${
      unread
        ? "border-emerald-200 bg-emerald-50"
        : "border-gray-200 bg-white"
    }`}>
      <div className="flex items-start gap-3">
        <div className="rounded-xl bg-white p-3 text-[#174D3B]">
          <Icon size={20} />
        </div>

        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex items-center gap-2">
            <h3 className="font-semibold text-gray-900">
              {t[notification.notification_type]}
            </h3>

            {unread && (
              <span
                aria-label={t.unread}
                className="h-2 w-2 rounded-full bg-red-500"
              />
            )}
          </div>

          <p className="text-sm text-gray-600">
            {getNotificationMessage(notification, language)}
          </p>

          <p className="text-xs text-gray-500">
            {getNotificationDate(notification.created_at, language)}
          </p>

          <div className="flex flex-wrap gap-4 pt-2">
            {href && (
              <Link
                href={href}
                className="text-sm font-medium text-emerald-700"
              >
                {t.openBook}
              </Link>
            )}

            {unread && (
              <button
                type="button"
                disabled={busy}
                onClick={onRead}
                className="text-sm text-gray-600 disabled:opacity-50"
              >
                {t.markRead}
              </button>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
