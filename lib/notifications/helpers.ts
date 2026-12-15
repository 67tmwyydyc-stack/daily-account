import type {
  NotificationLanguage,
  UserNotification,
} from "./config";

import { notificationTranslations } from "./translations";

export function getNotificationMessage(
  notification: UserNotification,
  language: NotificationLanguage
): string {
  const t = notificationTranslations[language];

  switch (notification.notification_type) {
    case "payment_due":
      return t.paymentMessage;
    case "receipt_due":
      return t.receiptMessage;
    case "payment_overdue":
    case "receipt_overdue":
      return t.overdueMessage;
    case "settlement_reminder":
      return t.settlementMessage;
    default:
      return t.systemMessage;
  }
}

export function getNotificationDate(
  value: string,
  language: NotificationLanguage
): string {
  const locale = {
    zh: "zh-MY",
    en: "en-MY",
    ms: "ms-MY",
  }[language];

  return new Intl.DateTimeFormat(locale, {
    timeZone: "Asia/Kuala_Lumpur",
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export function getNotificationHref(
  notification: UserNotification
): string | null {
  const id = notification.book_id;
  const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

  if (!id || !uuid.test(id)) return null;

  const base = `/account-books/${id}`;

  if (notification.notification_type === "settlement_reminder") {
    return base;
  }

  if (notification.notification_type === "system") {
    return null;
  }

  const type = notification.notification_type.startsWith("payment")
    ? "expense"
    : "income";

  const source = notification.source_id;

  return source && uuid.test(source)
    ? `${base}/scheduled-bills?type=${type}&bill=${source}`
    : `${base}/scheduled-bills?type=${type}`;
}
