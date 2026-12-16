import { WEB_FEATURES } from "@/lib/release/web-features";

const planningPreview =
  process.env.NODE_ENV === "development" &&
  process.env.NEXT_PUBLIC_FINANCIAL_PLANNING_PREVIEW === "true";

export const FINANCIAL_PLANNING_FEATURES = {
  calendar: planningPreview || WEB_FEATURES.planning,
  cashFlowForecast: planningPreview || WEB_FEATURES.planning,
} as const;

export const FORECAST_PERIODS = [
  7,
  30,
  90,
] as const;

export type ForecastPeriod =
  (typeof FORECAST_PERIODS)[number];

export const FINANCIAL_TIMEZONE =
  "Asia/Kuala_Lumpur";
