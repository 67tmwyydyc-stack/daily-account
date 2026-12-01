import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";

import {
  getRecoveryConsumptionData,
} from "@/lib/supabase/password-recovery";

export async function consumeRecoveryAuthorization(
  token: string | undefined,
  userId: string,
  sessionId: string
): Promise<boolean> {
  const authorization =
    getRecoveryConsumptionData(
      token,
      userId,
      sessionId
    );

  if (!authorization) {
    return false;
  }

  try {
    const admin = createAdminClient();

    const { data, error } = await admin.rpc(
      "consume_password_recovery",
      {
        p_nonce_hash:
          authorization.nonceHash,

        p_user_id:
          authorization.userId,

        p_session_id:
          authorization.sessionId,

        p_expires_at:
          authorization.expiresAt,
      }
    );

    if (error) {
      return false;
    }

    return data === true;

  } catch {
    return false;
  }
}