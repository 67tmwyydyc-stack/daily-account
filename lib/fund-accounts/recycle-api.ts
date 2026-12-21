import { createClient } from "@/lib/supabase/client";

export type RecycledFundAccount = {
  account_id: string;
  name: string;
  account_type: string;
  account_scope: string;
  deleted_at: string;
  expires_at: string;
  retention_days: number;
  days_remaining: number;
};

export async function recycleFundAccount(
  bookId: string,
  accountId: string
) {
  const supabase = createClient();

  const { data, error } = await supabase.rpc(
    "recycle_fund_account",
    {
      p_book_id: bookId,
      p_account_id: accountId,
    }
  );

  if (error) throw error;

  if (
    data?.success !== true ||
    data.account_id !== accountId
  ) {
    throw new Error("INVALID_RECYCLE_RESPONSE");
  }

  return data;
}

export async function restoreRecycledFundAccount(
  bookId: string,
  accountId: string
) {
  const supabase = createClient();

  const { data, error } = await supabase.rpc(
    "restore_recycled_fund_account",
    {
      p_book_id: bookId,
      p_account_id: accountId,
    }
  );

  if (error) throw error;

  if (
    data?.success !== true ||
    data.account_id !== accountId
  ) {
    throw new Error("INVALID_RESTORE_RESPONSE");
  }

  return data;
}

export async function getFundAccountRecycleBin(
  bookId: string
): Promise<RecycledFundAccount[]> {
  const supabase = createClient();

  const { data, error } = await supabase.rpc(
    "get_fund_account_recycle_bin",
    {
      p_book_id: bookId,
    }
  );

  if (error) throw error;

  if (
    data?.book_id !== bookId ||
    !Array.isArray(data.items)
  ) {
    throw new Error("INVALID_RECYCLE_LIST");
  }

  const seen = new Set<string>();

  return data.items.map((item: RecycledFundAccount) => {
    if (
      !item ||
      typeof item.account_id !== "string" ||
      typeof item.name !== "string" ||
      typeof item.account_type !== "string" ||
      typeof item.account_scope !== "string" ||
      typeof item.deleted_at !== "string" ||
      typeof item.expires_at !== "string" ||
      !Number.isFinite(Date.parse(item.deleted_at)) ||
      !Number.isFinite(Date.parse(item.expires_at)) ||
      ![7, 30].includes(item.retention_days) ||
      !Number.isInteger(item.days_remaining) ||
      item.days_remaining < 0 ||
      item.days_remaining > item.retention_days ||
      seen.has(item.account_id)
    ) {
      throw new Error("INVALID_RECYCLE_ITEM");
    }

    seen.add(item.account_id);

    return item;
  });
}
