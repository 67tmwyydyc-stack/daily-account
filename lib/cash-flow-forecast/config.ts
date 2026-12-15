export const FINANCIAL_PLANNING_FEATURES = {
  calendar: false,
  cashFlowForecast: false,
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
