import "server-only";

import { getMobileActor } from "./actor";

export async function requireActiveMobileActor(
  request: Request
) {
  const actor = await getMobileActor(request);

  const { data, error } = await actor.supabase.rpc(
    "mobile_has_active_session"
  );

  if (error) {
    throw new Error("MOBILE_UNAVAILABLE");
  }

  if (data !== true) {
    throw new Error("MOBILE_UNAUTHORIZED");
  }

  return actor;
}