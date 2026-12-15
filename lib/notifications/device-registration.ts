import {
  preparePushSubscription,
} from "./push-client";

import {
  getDevicePlatform,
} from "./device-support";

import {
  NOTIFICATION_FEATURES,
} from "./features";

export async function registerCurrentPushDevice(
  deviceName: string
): Promise<string> {

  if (
    !NOTIFICATION_FEATURES.webPush ||
    !NOTIFICATION_FEATURES.deviceManagement
  ) {
    throw new Error("DEVICE_REGISTRATION_DISABLED");
  }

  const name = deviceName.trim();

  if (!name || name.length > 100) {
    throw new Error("INVALID_DEVICE_NAME");
  }

  const subscription =
    await preparePushSubscription();

  const response = await fetch(
    "/api/notifications/devices",
    {
      method: "POST",
      credentials: "same-origin",
      cache: "no-store",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        deviceName: name,
        platform: getDevicePlatform(),
        subscription,
      }),
      signal: AbortSignal.timeout(15000),
    }
  );

  if (!response.ok) {
    throw new Error("DEVICE_REGISTRATION_FAILED");
  }

  const result = await response.json();

  if (
    typeof result.deviceId !== "string" ||
    result.active !== false
  ) {
    throw new Error("INVALID_DEVICE_RESPONSE");
  }

  return result.deviceId;
}
