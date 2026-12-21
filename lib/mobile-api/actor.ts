import "server-only";

import { createClient } from "@supabase/supabase-js";

import {
  isMobileUuid,
  readMobileBearer,
} from "./token";

export async function getMobileActor(
  request: Request
) {
  if (new URL(request.url).protocol !== "https:") {
    throw new Error("MOBILE_UNAUTHORIZED");
  }
  const token = readMobileBearer(
    request.headers.get("authorization")
  );

  if (!token) {
    throw new Error("MOBILE_UNAUTHORIZED");
  }

  const url =
    process.env.NEXT_PUBLIC_SUPABASE_URL;

  const key =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !key || !url.startsWith("https://")) {
    throw new Error("MOBILE_UNAVAILABLE");
  }

  const supabase = createClient(url, key, {
    global: {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });

  const { data, error } =
    await supabase.auth.getUser(token);

  if (
    error ||
    !data.user ||
    !isMobileUuid(data.user.id)
  ) {
    throw new Error("MOBILE_UNAUTHORIZED");
  }

  const claimsResult =
    await supabase.auth.getClaims(token);

  const claims = claimsResult.data?.claims;

  if (
    claimsResult.error ||
    !claims ||
    claims.sub !== data.user.id ||
    !isMobileUuid(claims.session_id)
  ) {
    throw new Error("MOBILE_UNAUTHORIZED");
  }

  return {
    supabase,
    userId: data.user.id,
    sessionId: claims.session_id,
  };
}