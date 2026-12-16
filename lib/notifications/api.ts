import { createClient } from "@/lib/supabase/client";

import {
  DEFAULT_NOTIFICATION_SETTINGS,
  NOTIFICATION_PAGE_SIZE,
  type NotificationSettings,
  type UserNotification,
} from "./config";

export async function getNotifications(
  page = 0
): Promise<UserNotification[]> {
  if (!Number.isSafeInteger(page) || page < 0 || page > 1000) {
    throw new Error("INVALID_PAGE");
  }

  const supabase = createClient();
  const start = page * NOTIFICATION_PAGE_SIZE;

  const { data, error } = await supabase
    .from("user_notifications")
    .select(
      "id,user_id,book_id,notification_type,source_id,created_at,read_at"
    )
    .order("created_at", { ascending: false })
    .order("id", { ascending: false })
    .range(start, start + NOTIFICATION_PAGE_SIZE - 1);

  if (error) {
    throw new Error("NOTIFICATIONS_LOAD_FAILED");
  }

  return (data ?? []) as UserNotification[];
}

export async function getUnreadNotificationCount(): Promise<number> {
  const supabase = createClient();

  const { data, error } = await supabase.rpc(
    "get_unread_notification_count"
  );

  if (error) {
    throw new Error("NOTIFICATION_COUNT_FAILED");
  }

  if (
    typeof data !== "number" &&
    !(typeof data === "string" && /^(0|[1-9][0-9]*)$/.test(data))
  ) {
    throw new Error("INVALID_NOTIFICATION_COUNT");
  }

  const count = Number(data);

  if (!Number.isSafeInteger(count) || count < 0) {
    throw new Error("INVALID_NOTIFICATION_COUNT");
  }

  return count;
}

export async function markNotificationRead(
  notificationId: string
): Promise<void> {
  const supabase = createClient();

  const { error } = await supabase.rpc(
    "mark_notification_read",
    { p_notification_id: notificationId }
  );

  if (error) {
    throw new Error("NOTIFICATION_UPDATE_FAILED");
  }
}

export async function markAllNotificationsRead(): Promise<void> {
  const supabase = createClient();

  const { error } = await supabase.rpc(
    "mark_all_notifications_read"
  );

  if (error) {
    throw new Error("NOTIFICATION_UPDATE_FAILED");
  }
}

export async function getNotificationSettings(): Promise<NotificationSettings> {
  const supabase = createClient();

  const { data, error } = await supabase
    .from("user_notification_settings")
    .select(
      "payment_reminders,receipt_reminders,overdue_reminders,settlement_reminders,push_enabled,reminder_hour,settlement_hour,language"
    )
    .maybeSingle();

  if (error) {
    throw new Error("NOTIFICATION_SETTINGS_FAILED");
  }

  return data
    ? (data as NotificationSettings)
    : { ...DEFAULT_NOTIFICATION_SETTINGS };
}

export async function saveNotificationSettings(
  settings: NotificationSettings
): Promise<NotificationSettings> {
  const supabase = createClient();

  const { data, error } = await supabase.rpc(
    "save_notification_settings",
    {
      p_payment_reminders: settings.payment_reminders,
      p_receipt_reminders: settings.receipt_reminders,
      p_overdue_reminders: settings.overdue_reminders,
      p_settlement_reminders: settings.settlement_reminders,
      p_push_enabled: settings.push_enabled,
      p_reminder_hour: settings.reminder_hour,
      p_settlement_hour: settings.settlement_hour,
      p_language: settings.language,
    }
  );

  if (error || !data) {
    throw new Error("NOTIFICATION_SETTINGS_SAVE_FAILED");
  }

  return data as NotificationSettings;
}
