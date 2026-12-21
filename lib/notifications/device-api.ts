import { isFinancialTimestamp } from "../finance/timestamp";
import { notificationUuid, validDeviceName, validDevicePlatform } from "./device-validation";
﻿import { createClient } from "@/lib/supabase/client";
import type { DevicePlatform } from "./device-support";

export type NotificationDevice = {
  id: string;
  device_name: string;
  platform: DevicePlatform;
  is_active: boolean;
  created_at: string;
  last_seen_at: string;
};

export async function getNotificationDevices():
  Promise<NotificationDevice[]> {
  const supabase = createClient();

  const { data, error } = await supabase.rpc(
    "list_notification_devices"
  );

  if (error) {
    throw new Error("DEVICE_LIST_FAILED");
  }

  if (!Array.isArray(data)) throw new Error("INVALID_DEVICE_LIST");
  const seen = new Set<string>();
  return data.map(row => {
    if (!row || !notificationUuid(row.id) || seen.has(row.id.toLowerCase()) ||
        !validDeviceName(row.device_name) || !validDevicePlatform(row.platform) ||
        typeof row.is_active !== "boolean" || !isFinancialTimestamp(row.created_at) ||
        !isFinancialTimestamp(row.last_seen_at) ||
        Date.parse(row.last_seen_at) < Date.parse(row.created_at)) {
      throw new Error("INVALID_DEVICE_LIST");
    }
    seen.add(row.id.toLowerCase());
    return {
      id: row.id, device_name: row.device_name, platform: row.platform,
      is_active: row.is_active, created_at: row.created_at, last_seen_at: row.last_seen_at,
    };
  });
}

export async function disableNotificationDevice(
  deviceId: string
): Promise<void> {
  if (!notificationUuid(deviceId)) {
    throw new Error("INVALID_DEVICE");
  }

  const supabase = createClient();

  const { data, error } = await supabase.rpc(
    "disable_notification_device",
    { p_device_id: deviceId }
  );

  if (error || data !== true) {
    throw new Error("DEVICE_DISABLE_FAILED");
  }
}

export async function disableAllNotificationDevices():
  Promise<number> {
  const supabase = createClient();

  const { data, error } = await supabase.rpc(
    "disable_all_notification_devices"
  );

  if (error) {
    throw new Error("DEVICES_DISABLE_FAILED");
  }

  if (typeof data !== "number" &&
      !(typeof data === "string" && /^(0|[1-9]\d*)$/.test(data))) {
    throw new Error("INVALID_DEVICE_COUNT");
  }
  const count = Number(data);

  if (!Number.isSafeInteger(count) || count < 0) {
    throw new Error("INVALID_DEVICE_COUNT");
  }

  return count;
}
