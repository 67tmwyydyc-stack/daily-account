import "server-only";

import { createClient } from "@/lib/supabase/server";

import {
  normalizeBillingSnapshot,
} from "./normalize";

export async function readMyBillingSnapshot() {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    throw new Error("AUTH_REQUIRED");
  }

  const { data, error } = await supabase.rpc(
    "get_my_billing_snapshot"
  );

  if (error) {
    throw new Error("BILLING_LOAD_FAILED");
  }

  return normalizeBillingSnapshot(data);
}
