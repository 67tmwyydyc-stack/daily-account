export const FUND_ACCOUNT_TYPES = [
  "custom",
  "cash",
  "tng",
  "card",
  "bank",
  "duitnow",
  "grabpay",
  "boost",
  "shopeepay",
  "maybank",
  "cimb",
  "public_bank",
  "rhb",
  "hong_leong",
  "uob",
  "ambank",
  "bank_islam",
  "bsn",
  "alliance_bank",
  "affin_bank",
  "ocbc",
  "hsbc",
  "petty_cash",
] as const;

export type FundAccountType =
  (typeof FUND_ACCOUNT_TYPES)[number];

export type FundAccountScope =
  "permanent" | "temporary";

export type FundAccountLanguage =
  "en" | "zh" | "ms";

export interface FundAccount {
  id: string;
  book_id: string;
  name: string;
  account_type: FundAccountType;
  account_scope: FundAccountScope;
  active_date: string | null;
  sort_order: number;
  is_archived: boolean;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface CreateFundAccountInput {
  book_id: string;
  name: string;
  account_type: FundAccountType;
  account_scope: FundAccountScope;
  active_date: string | null;
}

export interface UpdateFundAccountInput {
  name: string;
  sort_order: number;
  is_archived: boolean;
  make_permanent?: boolean;
}

export const MAX_FUND_ACCOUNT_NAME_LENGTH = 100;

export const FUND_ACCOUNT_LABELS: Record<
  FundAccountType,
  Record<FundAccountLanguage, string>
> = {
  custom: {
    en: "Custom",
    zh: "自定义",
    ms: "Tersuai",
  },

  cash: {
    en: "Cash",
    zh: "现金",
    ms: "Tunai",
  },

  tng: {
    en: "Touch 'n Go",
    zh: "Touch 'n Go",
    ms: "Touch 'n Go",
  },

  card: {
    en: "Card Terminal",
    zh: "刷卡机",
    ms: "Terminal Kad",
  },

  bank: {
    en: "Bank Transfer",
    zh: "银行转账",
    ms: "Pindahan Bank",
  },

  duitnow: {
    en: "DuitNow QR",
    zh: "DuitNow QR",
    ms: "DuitNow QR",
  },

  grabpay: {
    en: "GrabPay",
    zh: "GrabPay",
    ms: "GrabPay",
  },

  boost: {
    en: "Boost",
    zh: "Boost",
    ms: "Boost",
  },

  shopeepay: {
    en: "ShopeePay",
    zh: "ShopeePay",
    ms: "ShopeePay",
  },

  maybank: {
    en: "Maybank",
    zh: "Maybank",
    ms: "Maybank",
  },

  cimb: {
    en: "CIMB",
    zh: "CIMB",
    ms: "CIMB",
  },

  public_bank: {
    en: "Public Bank",
    zh: "Public Bank",
    ms: "Public Bank",
  },

  rhb: {
    en: "RHB",
    zh: "RHB",
    ms: "RHB",
  },

  hong_leong: {
    en: "Hong Leong Bank",
    zh: "Hong Leong Bank",
    ms: "Hong Leong Bank",
  },

  uob: {
    en: "UOB",
    zh: "UOB",
    ms: "UOB",
  },

  ambank: {
    en: "AmBank",
    zh: "AmBank",
    ms: "AmBank",
  },

  bank_islam: {
    en: "Bank Islam",
    zh: "Bank Islam",
    ms: "Bank Islam",
  },

  bsn: {
    en: "BSN",
    zh: "BSN",
    ms: "BSN",
  },

  alliance_bank: {
    en: "Alliance Bank",
    zh: "Alliance Bank",
    ms: "Alliance Bank",
  },

  affin_bank: {
    en: "Affin Bank",
    zh: "Affin Bank",
    ms: "Affin Bank",
  },

  ocbc: {
    en: "OCBC",
    zh: "OCBC",
    ms: "OCBC",
  },

  hsbc: {
    en: "HSBC",
    zh: "HSBC",
    ms: "HSBC",
  },

  petty_cash: {
    en: "Petty Cash",
    zh: "备用金",
    ms: "Wang Runcit",
  },
};

export const FUND_ACCOUNT_SCOPE_LABELS: Record<
  FundAccountScope,
  Record<FundAccountLanguage, string>
> = {
  permanent: {
    en: "Keep permanently",
    zh: "长期保留",
    ms: "Kekal",
  },

  temporary: {
    en: "Selected date only",
    zh: "仅限所选日期",
    ms: "Tarikh dipilih sahaja",
  },
};

export function isValidFundAccountType(
  value: unknown
): value is FundAccountType {
  return (
    typeof value === "string" &&
    FUND_ACCOUNT_TYPES.some(
      (type) => type === value
    )
  );
}

export function isValidFundAccountScope(
  value: unknown
): value is FundAccountScope {
  return (
    value === "permanent" ||
    value === "temporary"
  );
}

export function isValidFundAccountName(
  value: unknown
): value is string {
  if (typeof value !== "string") {
    return false;
  }

  const name = value.trim();
  const length = Array.from(name).length;

  return (
    length >= 1 &&
    length <= MAX_FUND_ACCOUNT_NAME_LENGTH &&
    !/[\u0000-\u001F\u007F]/.test(name)
  );
}

export function getFundAccountLabel(
  type: FundAccountType,
  language: FundAccountLanguage
): string {
  return FUND_ACCOUNT_LABELS[type][language];
}

export function getAvailableFundAccounts(
  accounts: FundAccount[],
  date: string
): FundAccount[] {
  return accounts
    .filter(
      (account) =>
        !account.is_archived &&
        (
          account.account_scope === "permanent" ||
          account.active_date === date
        )
    )
    .sort(
      (a, b) =>
        a.sort_order - b.sort_order ||
        a.created_at.localeCompare(b.created_at) ||
        a.id.localeCompare(b.id)
    );
}