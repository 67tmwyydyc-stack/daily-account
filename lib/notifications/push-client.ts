import {
  supportsWebPush,
  isStandaloneApp,
  getDevicePlatform,
  registerNotificationWorker,
} from "./device-support";

import { NOTIFICATION_FEATURES } from "./features";

function decodeVapidKey(value: string): Uint8Array {
  if (!/^[A-Za-z0-9_-]+$/.test(value)) {
    throw new Error("INVALID_VAPID_KEY");
  }

  const padding = "=".repeat(
    (4 - value.length % 4) % 4
  );

  const base64 = (value + padding)
    .replace(/-/g, "+")
    .replace(/_/g, "/");

  const decoded = atob(base64);

  const bytes = Uint8Array.from(
    decoded,
    (char) => char.charCodeAt(0)
  );

  if (bytes.length !== 65 || bytes[0] !== 4) {
    throw new Error("INVALID_VAPID_KEY");
  }

  return bytes;
}

export async function preparePushSubscription():
  Promise<PushSubscriptionJSON> {

  if (!NOTIFICATION_FEATURES.webPush) {
    throw new Error("PUSH_NOT_ENABLED");
  }

  if (!supportsWebPush()) {
    throw new Error("PUSH_UNSUPPORTED");
  }

  if (
    getDevicePlatform() === "ios" &&
    !isStandaloneApp()
  ) {
    throw new Error("IOS_INSTALL_REQUIRED");
  }

  const publicKey =
    process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;

  if (!publicKey) {
    throw new Error("PUSH_NOT_CONFIGURED");
  }

  const key = decodeVapidKey(publicKey);

  const permission =
    await Notification.requestPermission();

  if (permission !== "granted") {
    throw new Error("PUSH_PERMISSION_DENIED");
  }

  await registerNotificationWorker();

  const registration =
    await navigator.serviceWorker.ready;

  const existing =
    await registration.pushManager.getSubscription();

  if (existing) {
    return existing.toJSON();
  }

  const subscription =
    await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: Uint8Array.from(key),
    });

  return subscription.toJSON();
}

export async function unsubscribeCurrentDevice():
  Promise<void> {

  if (
    typeof navigator === "undefined" ||
    !("serviceWorker" in navigator)
  ) {
    return;
  }

  const registration =
    await navigator.serviceWorker.getRegistration("/");

  if (!registration) return;

  const subscription =
    await registration.pushManager.getSubscription();

  if (subscription) {
    await subscription.unsubscribe();
  }
}
