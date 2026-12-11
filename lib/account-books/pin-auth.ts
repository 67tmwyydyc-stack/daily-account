import { createClient } from "@/lib/supabase/server";
import { isPinUuid } from "./pin-request";

export async function getPinActor() {
  const supabase = await createClient();

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    throw new Error("UNAUTHORIZED");
  }

  const {
    data,
    error: claimsError,
  } = await supabase.auth.getClaims();

  const claims = data?.claims;

  if (
    claimsError ||
    !claims ||
    claims.sub !== user.id ||
    !isPinUuid(claims.session_id)
  ) {
    throw new Error("UNAUTHORIZED");
  }

  return {
    supabase,
    userId: user.id,
    sessionId: claims.session_id,
  };
}