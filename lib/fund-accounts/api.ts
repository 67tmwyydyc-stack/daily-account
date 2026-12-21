import { isFinancialTimestamp } from "../finance/timestamp";
import { createClient } from "@/lib/supabase/client";

import {
  type FundAccount,
  type CreateFundAccountInput,
  type UpdateFundAccountInput,
  isValidFundAccountName,
  isValidFundAccountType,
  isValidFundAccountScope,
} from "./config";

import {
  getMalaysiaDate,
  isValidTransactionDate,
} from "@/lib/transactions/config";

const PAGE_SIZE = 500;

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const ACCOUNT_COLUMNS = `
  id,
  book_id,
  name,
  account_type,
  account_scope,
  active_date,
  sort_order,
  is_archived,
  created_by,
  created_at,
  updated_at
`;

function validateId(value: string): void {
  if (
    typeof value !== "string" ||
    !UUID_PATTERN.test(value)
  ) {
    throw new Error("INVALID_ID");
  }
}

function normalizeAccount(
  value: unknown
): FundAccount {
  const account = Array.isArray(value)
    ? value.length === 1
      ? value[0]
      : null
    : value;

  if (
    !account ||
    typeof account !== "object"
  ) {
    throw new Error("INVALID_FUND_ACCOUNT");
  }

  const a = account as FundAccount;

  validateId(a.id);
  validateId(a.book_id);
  validateId(a.created_by);

  if (
    typeof a.name !== "string" || !isValidFundAccountName(a.name) ||
    !isValidFundAccountType(a.account_type) ||
    !isValidFundAccountScope(a.account_scope) ||
    !Number.isSafeInteger(a.sort_order) ||
    a.sort_order < 0 ||
    typeof a.is_archived !== "boolean" ||
    !isFinancialTimestamp(a.created_at) ||
    !isFinancialTimestamp(a.updated_at)
  ) {
    throw new Error("INVALID_FUND_ACCOUNT");
  }

  if (
    a.account_scope === "permanent" &&
    a.active_date !== null
  ) {
    throw new Error("INVALID_FUND_ACCOUNT_DATE");
  }

  if (
    a.account_scope === "temporary" &&
    (
      typeof a.active_date !== "string" ||
      !isValidTransactionDate(a.active_date)
    )
  ) {
    throw new Error("INVALID_FUND_ACCOUNT_DATE");
  }

  return a;
}

function getSafeError(
  message: string
): string {
  const allowedErrors = [
    "AUTH_REQUIRED",
    "INVALID_ACCOUNT_NAME",
    "INVALID_ACCOUNT_SCOPE",
    "INVALID_ACCOUNT_TYPE",
    "INVALID_ACCOUNT_SETTINGS",
    "INVALID_ACTIVE_DATE",
    "FUND_ACCOUNT_ACCESS_DENIED",
    "FUND_ACCOUNT_NOT_FOUND",
    "FUND_ACCOUNT_NAME_EXISTS",
    "FUND_ACCOUNT_LIMIT",
    "ACCOUNTING_DATE_SETTLED",
  ];

  return allowedErrors.includes(message)
    ? message
    : "FUND_ACCOUNT_REQUEST_FAILED";
}

export async function getFundAccounts(
  bookId: string
): Promise<FundAccount[]> {
  validateId(bookId);

  const supabase = createClient();
  const accounts: FundAccount[] = [];
  const seenAccountIds = new Set<string>();

  let offset = 0;

  while (true) {
    const { data, error } = await supabase
      .from("fund_accounts")
      .select(ACCOUNT_COLUMNS)
      .eq("book_id", bookId)
      .order("sort_order", {
        ascending: true,
      })
      .order("created_at", {
        ascending: true,
      })
      .order("id", {
        ascending: true,
      })
      .range(
        offset,
        offset + PAGE_SIZE - 1
      );

    if (error) {
      throw new Error(
        "FUND_ACCOUNT_LOAD_FAILED"
      );
    }

    if (!Array.isArray(data) || data.length > PAGE_SIZE) {
      throw new Error("INVALID_FUND_PAGE");
    }
    const rows = data;

    for (const row of rows) {
      const account = normalizeAccount(row);

      if (account.book_id !== bookId) {
        throw new Error(
          "FUND_ACCOUNT_BOOK_MISMATCH"
        );
      }

      if (seenAccountIds.has(account.id)) {
        throw new Error("DUPLICATE_FUND_ACCOUNT");
      }

      seenAccountIds.add(account.id);
      accounts.push(account);
    }

    if (rows.length < PAGE_SIZE) {
      break;
    }

    offset += PAGE_SIZE;
  }

  return Array.from(
    new Map(
      accounts.map(
        (account) => [account.id, account]
      )
    ).values()
  );
}

export async function createFundAccount(
  input: CreateFundAccountInput
): Promise<FundAccount> {
  validateId(input.book_id);

  if (!isValidFundAccountName(input.name)) {
    throw new Error("INVALID_ACCOUNT_NAME");
  }

  if (
    !isValidFundAccountType(input.account_type)
  ) {
    throw new Error("INVALID_ACCOUNT_TYPE");
  }

  if (
    !isValidFundAccountScope(input.account_scope)
  ) {
    throw new Error("INVALID_ACCOUNT_SCOPE");
  }

  if (
    input.account_scope === "permanent" &&
    input.active_date !== null
  ) {
    throw new Error("INVALID_ACTIVE_DATE");
  }

  if (input.account_scope === "temporary") {
    if (
      !input.active_date ||
      !isValidTransactionDate(input.active_date) ||
      input.active_date > getMalaysiaDate()
    ) {
      throw new Error("INVALID_ACTIVE_DATE");
    }
  }

  const supabase = createClient();

  const { data, error } = await supabase.rpc(
    "create_fund_account",
    {
      p_book_id: input.book_id,
      p_name: input.name.trim(),
      p_account_type: input.account_type,
      p_account_scope: input.account_scope,
      p_active_date: input.active_date,
    }
  );

  if (error) {
    throw new Error(
      getSafeError(error.message)
    );
  }

  const account = normalizeAccount(data);

  if (
    account.book_id !== input.book_id ||
    account.account_type !== input.account_type ||
    account.account_scope !== input.account_scope ||
    account.active_date !== input.active_date ||
    account.is_archived
  ) {
    throw new Error(
      "FUND_ACCOUNT_RESPONSE_MISMATCH"
    );
  }

  return account;
}

export async function updateFundAccount(
  accountId: string,
  input: UpdateFundAccountInput
): Promise<FundAccount> {
  validateId(accountId);

  if (!isValidFundAccountName(input.name)) {
    throw new Error("INVALID_ACCOUNT_NAME");
  }

  if (
    !Number.isSafeInteger(input.sort_order) ||
    input.sort_order < 0 ||
    input.sort_order > 1000000 ||
    typeof input.is_archived !== "boolean" ||
    (
      input.make_permanent !== undefined &&
      typeof input.make_permanent !== "boolean"
    )
  ) {
    throw new Error(
      "INVALID_ACCOUNT_SETTINGS"
    );
  }

  const supabase = createClient();

  const { data, error } = await supabase.rpc(
    "update_fund_account",
    {
      p_account_id: accountId,
      p_name: input.name.trim(),
      p_sort_order: input.sort_order,
      p_is_archived: input.is_archived,
      p_make_permanent:
        input.make_permanent ?? false,
    }
  );

  if (error) {
    throw new Error(
      getSafeError(error.message)
    );
  }

  const account = normalizeAccount(data);

  if (
    account.id !== accountId ||
    account.is_archived !== input.is_archived ||
    account.sort_order !== input.sort_order ||
    (
      input.make_permanent === true &&
      account.account_scope !== "permanent"
    )
  ) {
    throw new Error(
      "FUND_ACCOUNT_RESPONSE_MISMATCH"
    );
  }

  return account;
}

export async function archiveFundAccount(
  account: FundAccount
): Promise<FundAccount> {
  return updateFundAccount(account.id, {
    name: account.name,
    sort_order: account.sort_order,
    is_archived: true,
  });
}

export async function restoreFundAccount(
  account: FundAccount
): Promise<FundAccount> {
  return updateFundAccount(account.id, {
    name: account.name,
    sort_order: account.sort_order,
    is_archived: false,
  });
}

export async function makeFundAccountPermanent(
  account: FundAccount
): Promise<FundAccount> {
  return updateFundAccount(account.id, {
    name: account.name,
    sort_order: account.sort_order,
    is_archived: account.is_archived,
    make_permanent: true,
  });
}