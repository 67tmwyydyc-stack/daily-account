import { WEB_FEATURES } from "@/lib/release/web-features";

export const FIXED_EXPENSE_FEATURES = {
  enabled: WEB_FEATURES.fixedExpenses,
  editing:
    WEB_FEATURES.fixedExpenses &&
    process.env.NEXT_PUBLIC_WEB_FIXED_EXPENSE_EDITING === "true",
  suggestions: false,
} as const;

export const FIXED_EXPENSE_PERIODS = [
  3,
  6,
  12,
] as const;

export type FixedExpensePeriod =
  (typeof FIXED_EXPENSE_PERIODS)[number];

export const MAX_FIXED_EXPENSE_CENTS =
  99999999999;

export const FIXED_EXPENSE_TIME_ZONE =
  "Asia/Kuala_Lumpur";
