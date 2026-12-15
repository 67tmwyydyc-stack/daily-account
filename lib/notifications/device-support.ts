export type DevicePlatform =
  | "android"
  | "ios"
  | "windows"
  | "macos"
  | "other";

export function getDevicePlatform(): DevicePlatform {
  if (typeof navigator === "undefined") {
    return "other";
  }

  const ua = navigator.userAgent;

  if (/Android/i.test(ua)) return "android";

  if (
    /iPhone|iPad|iPod/i.test(ua) ||
    (
      /Macintosh/i.test(ua) &&
      navigator.maxTouchPoints > 1
    )
  ) {
    return "ios";
  }

  if (/Windows/i.test(ua)) return "windows";
  if (/Macintosh|Mac OS/i.test(ua)) return "macos";

  return "other";
}

export function isStandaloneApp(): boolean {
  if (typeof window === "undefined") return false;

  const iosNavigator = navigator as Navigator & {
    standalone?: boolean;
  };

  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    iosNavigator.standalone === true
  );
}

export function supportsWebPush(): boolean {
  if (typeof window === "undefined") return false;

  return (
    window.isSecureContext &&
    "serviceWorker" in navigator &&
    "PushManager" in window &&
    "Notification" in window
  );
}

export function getPushPermission():
  | NotificationPermission
  | "unsupported" {
  if (!supportsWebPush()) return "unsupported";

  return Notification.permission;
}

export async function registerNotificationWorker() {
  if (
    typeof window === "undefined" ||
    !window.isSecureContext ||
    !("serviceWorker" in navigator)
  ) {
    throw new Error("SERVICE_WORKER_UNSUPPORTED");
  }

  return navigator.serviceWorker.register("/sw.js", {
    scope: "/",
    updateViaCache: "none",
  });
}
