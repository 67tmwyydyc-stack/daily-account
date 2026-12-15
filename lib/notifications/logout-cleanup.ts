import { createClient } from "@/lib/supabase/client";

import {
  unsubscribeCurrentDevice,
} from "./push-client";

export async function cleanupPushBeforeLogout():
  Promise<void> {

  const supabase = createClient();

  const { error } = await supabase.rpc(
    "disable_current_session_devices"
  );

  if (error) {
    throw new Error("DEVICE_SESSION_DISABLE_FAILED");
  }

  await unsubscribeCurrentDevice();

  if (
    typeof navigator !== "undefined" &&
    "serviceWorker" in navigator
  ) {
    const registration =
      await navigator.serviceWorker.getRegistration("/");

    if (registration) {
      const notifications =
        await registration.getNotifications();

      for (const notification of notifications) {
        notification.close();
      }
    }
  }
}
