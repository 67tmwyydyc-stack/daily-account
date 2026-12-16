import { WEB_FEATURES } from "@/lib/release/web-features";

export const MONTHLY_BUDGET_FEATURES = {
  enabled: WEB_FEATURES.budgets,
  editing:
    WEB_FEATURES.budgets &&
    process.env.NEXT_PUBLIC_WEB_BUDGET_EDITING === "true",
} as const;

export const BUDGET_WARNING_PERCENT = 80;

export const MAX_MONTHLY_BUDGET_CENTS =
  99999999999;

export const BUDGET_TIME_ZONE =
  "Asia/Kuala_Lumpur";
