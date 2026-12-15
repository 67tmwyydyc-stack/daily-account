import "server-only";

export function isPushRegistrationEnabled(): boolean {
  return process.env.PUSH_REGISTRATION_ENABLED === "true";
}

export function isPushDeliveryEnabled(): boolean {
  return process.env.PUSH_DELIVERY_ENABLED === "true";
}
