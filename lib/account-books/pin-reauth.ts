import { canUsePasswordPinReauth } from "@/lib/account-books/pin-reauth-security";
import { createClient } from "@supabase/supabase-js";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient as createServerClient } from "@/lib/supabase/server";

export function isReauthPassword(
  value: unknown
): value is string {
  return (
    typeof value === "string" &&
    value.length > 0 &&
    value.length <= 1024
  );
}

export async function verifyPinOwnerPassword(
  userId: string,
  password: string
): Promise<boolean> {
  if (!(await canUsePasswordPinReauth(userId))) {
    return false;
  }

  if (!isReauthPassword(password)) {
    return false;
  }

  const server = await createServerClient();

  const {
    data: { user },
    error: userError,
  } = await server.auth.getUser();

  if (
    userError ||
    !user ||
    user.id !== userId ||
    !user.email
  ) {
    return false;
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;

  const key =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) {
    throw new Error("PIN_REQUEST_FAILED");
  }

  const admin = createAdminClient();

  const { data: allowed, error: limitError } =
    await admin.rpc(
      "consume_book_pin_reauth_attempt",
      { p_user_id: userId }
    );

  if (limitError) {
    throw new Error("PIN_REQUEST_FAILED");
  }

  if (allowed !== true) {
    throw new Error("PIN_RATE_LIMIT");
  }

  const isolated = createClient(url, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });

  try {
    const { data, error } =
      await isolated.auth.signInWithPassword({
        email: user.email,
        password,
      });

    if (error) {
      if (error.status === 429) {
        throw new Error("PIN_RATE_LIMIT");
      }

      return false;
    }

    return (
      data.user?.id === userId &&
      Boolean(data.session)
    );
  } finally {
    await isolated.auth.signOut({
      scope: "local",
    }).catch(() => undefined);
  }
}