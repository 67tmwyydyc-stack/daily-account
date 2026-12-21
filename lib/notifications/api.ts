import { notificationUuid } from "./device-validation";
import { isFinancialTimestamp } from "../finance/timestamp";
import { NOTIFICATION_FEATURES } from "./features";
import { createClient } from "@/lib/supabase/client";

import {
  DEFAULT_NOTIFICATION_SETTINGS,
  NOTIFICATION_PAGE_SIZE,
  NOTIFICATION_TYPES,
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
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user?.id) throw new Error("NOTIFICATIONS_LOAD_FAILED");

  const start = page * NOTIFICATION_PAGE_SIZE;

  const { data, error } = await supabase
    .from("user_notifications")
    .select(
      "id,user_id,book_id,notification_type,source_id,created_at,read_at"
    )
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .order("id", { ascending: false })
    .range(start, start + NOTIFICATION_PAGE_SIZE - 1);

  if (error) {
    throw new Error("NOTIFICATIONS_LOAD_FAILED");
  }

  if (!Array.isArray(data) || data.length > NOTIFICATION_PAGE_SIZE) {
    throw new Error("INVALID_NOTIFICATION_LIST");
  }

  const ids = new Set<string>();
  for (const row of data) {
    if (
      !row || !notificationUuid(row.id) || ids.has(row.id) ||
      typeof row.user_id !== "string" || !row.user_id || row.user_id !== user.id ||
      !NOTIFICATION_TYPES.includes(row.notification_type) ||
      typeof row.created_at !== "string" || !isFinancialTimestamp(row.created_at) ||
      (row.read_at !== null &&
        (typeof row.read_at !== "string" || !isFinancialTimestamp(row.read_at))) ||
      (row.book_id !== null && !notificationUuid(row.book_id)) ||
      (row.source_id !== null && !notificationUuid(row.source_id))
    ) {
      throw new Error("INVALID_NOTIFICATION_LIST");
    }
    ids.add(row.id);
  }
  return data;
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
  if (!notificationUuid(notificationId)) throw new Error("INVALID_NOTIFICATION_ID");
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

function checkedSettings(value: unknown): NotificationSettings {
  const row = value as NotificationSettings;
  if (!row || typeof row.payment_reminders !== "boolean" ||
      typeof row.receipt_reminders !== "boolean" || typeof row.overdue_reminders !== "boolean" ||
      typeof row.settlement_reminders !== "boolean" || typeof row.push_enabled !== "boolean" ||
      ![row.reminder_hour,row.settlement_hour].every(h => Number.isInteger(h) && h >= 0 && h < 24) ||
      !["zh","ms","en"].includes(row.language)) throw new Error("INVALID_NOTIFICATION_SETTINGS");
  return {
    payment_reminders: row.payment_reminders, receipt_reminders: row.receipt_reminders,
    overdue_reminders: row.overdue_reminders, settlement_reminders: row.settlement_reminders,
    push_enabled: row.push_enabled, reminder_hour: row.reminder_hour,
    settlement_hour: row.settlement_hour, language: row.language,
  };
}

export async function getNotificationSettings() {
  const supabase = createClient();

  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user?.id) throw new Error("NOTIFICATION_SETTINGS_FAILED");
  const { data, error } = await supabase
    .from("user_notification_settings")
    .select(
      "user_id,payment_reminders,receipt_reminders,overdue_reminders,settlement_reminders,push_enabled,reminder_hour,settlement_hour,language"
    )
    .eq("user_id", user.id)
    .maybeSingle();

  if (error) {
    throw new Error("NOTIFICATION_SETTINGS_FAILED");
  }

  if (data !== null && data?.user_id !== user.id) throw new Error("NOTIFICATION_SETTINGS_FAILED");
  return { owner: user.id, settings: checkedSettings(data ?? DEFAULT_NOTIFICATION_SETTINGS) };
}

export async function saveNotificationSettings(
  settings: NotificationSettings,
  owner: string
): Promise<NotificationSettings> {
  const supabase = createClient();

  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user?.id || user.id !== owner) throw new Error("NOTIFICATION_SETTINGS_FAILED");
  const expected = checkedSettings(settings);
  if (expected.push_enabled && !NOTIFICATION_FEATURES.webPush) throw new Error("PUSH_DISABLED");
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

  const result = checkedSettings(data);
  if ((data.user_id !== undefined && data.user_id !== owner) ||
      JSON.stringify(result) !== JSON.stringify(expected)) {
    throw new Error("NOTIFICATION_SETTINGS_SAVE_FAILED");
  }
  return result;
}
