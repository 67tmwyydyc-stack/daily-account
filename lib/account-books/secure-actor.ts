import { getPinActor } from "@/lib/account-books/pin-auth";
import { createAdminClient } from "@/lib/supabase/admin";

export async function getSecureBookActor() {
  return getPinActor();
}

export async function canSecurelyModifyAttachment(
  userId: string,
  transactionId: string,
  sessionId: string
): Promise<boolean> {
  const admin = createAdminClient();

  const { data, error } = await admin.rpc(
    "can_actor_modify_attachment_secure",
    {
      p_user_id: userId,
      p_transaction_id: transactionId,
      p_session_id: sessionId,
    }
  );

  if (error) {
    throw new Error("ATTACHMENT_PERMISSION_FAILED");
  }

  return data === true;
}

export async function canSecurelyManageBookLogo(
  userId: string,
  bookId: string,
  sessionId: string
): Promise<boolean> {
  const admin = createAdminClient();

  const { data, error } = await admin.rpc(
    "can_actor_manage_book_logo_secure",
    {
      p_user_id: userId,
      p_book_id: bookId,
      p_session_id: sessionId,
    }
  );

  if (error) {
    throw new Error("LOGO_PERMISSION_FAILED");
  }

  return data === true;
}