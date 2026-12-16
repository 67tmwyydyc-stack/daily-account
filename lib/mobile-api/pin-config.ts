import "server-only";
import { isMobileApiEnabled } from "./config";

export function isMobilePinEnabled(): boolean {
  return (
    isMobileApiEnabled() &&
    process.env.MOBILE_PIN_ENABLED === "true"
  );
}