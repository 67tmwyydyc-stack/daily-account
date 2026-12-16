import "server-only";
import { isMobileApiEnabled } from "./config";

export function isMobileMutationEnabled() {
  return (
    isMobileApiEnabled() &&
    process.env.MOBILE_MUTATIONS_ENABLED === "true"
  );
}