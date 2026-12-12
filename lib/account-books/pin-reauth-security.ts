import { createClient } from "@/lib/supabase/server";

export async function canUsePasswordPinReauth(
  expectedUserId: string
): Promise<boolean> {
  const supabase = await createClient();

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (
    userError ||
    !user ||
    user.id !== expectedUserId ||
    !user.email
  ) {
    return false;
  }

  const factors = await supabase.auth.mfa.listFactors();

  if (factors.error || !factors.data) {
    return false;
  }

  if (
    factors.data.all.some(
      (factor) => factor.status === "verified"
    )
  ) {
    return false;
  }

  const assurance =
    await supabase.auth.mfa.getAuthenticatorAssuranceLevel();

  if (assurance.error || !assurance.data) {
    return false;
  }

  if (
    assurance.data.currentLevel !== "aal1" ||
    assurance.data.nextLevel !== "aal1"
  ) {
    return false;
  }

  return true;
}