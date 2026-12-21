import type { DevicePlatform } from "./device-support";

export function validDeviceName(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0 &&
    value.trim().length <= 100 && !/[\u0000-\u001f\u007f]/.test(value);
}

export function validDevicePlatform(value: unknown): value is DevicePlatform {
  return typeof value === "string" &&
    ["android","ios","windows","macos","other"].includes(value);
}

export function notificationUuid(value: unknown): value is string {
  return typeof value === "string" &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
}
