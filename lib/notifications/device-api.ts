import { createClient } from "@/lib/supabase/client";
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

  return (data ?? []) as NotificationDevice[];
}

export async function disableNotificationDevice(
  deviceId: string
): Promise<void> {
  const uuid =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

  if (!uuid.test(deviceId)) {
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

  const count = Number(data);

  if (!Number.isSafeInteger(count) || count < 0) {
    throw new Error("INVALID_DEVICE_COUNT");
  }

  return count;
}
