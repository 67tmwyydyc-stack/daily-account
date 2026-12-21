export type NotificationLanguage = "zh" | "en" | "ms";

export const NOTIFICATION_TYPES = [
  "payment_due", "receipt_due", "payment_overdue", "receipt_overdue",
  "settlement_reminder", "system",
] as const;

export type NotificationType = typeof NOTIFICATION_TYPES[number];

export type UserNotification = {
  id: string;
  user_id: string;
  book_id: string | null;
  notification_type: NotificationType;
  source_id: string | null;
  created_at: string;
  read_at: string | null;
};

export type NotificationSettings = {
  payment_reminders: boolean;
  receipt_reminders: boolean;
  overdue_reminders: boolean;
  settlement_reminders: boolean;
  push_enabled: boolean;
  reminder_hour: number;
  settlement_hour: number;
  language: NotificationLanguage;
};

export const DEFAULT_NOTIFICATION_SETTINGS: NotificationSettings = {
  payment_reminders: true,
  receipt_reminders: true,
  overdue_reminders: true,
  settlement_reminders: false,
  push_enabled: false,
  reminder_hour: 9,
  settlement_hour: 22,
  language: "en",
};

export const NOTIFICATION_PAGE_SIZE = 30;
