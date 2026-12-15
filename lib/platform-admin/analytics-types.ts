export type AnalyticsValueBand =
  | "30-49"
  | "50-99"
  | "100-249"
  | "250-499"
  | "500-999"
  | "1000+";

export type AnalyticsMetricCode =
  | "active_book_band"
  | "settlement_activity_band";

export interface PlatformAnalyticsPublication {
  periodMonth: string;
  cohortCode: "commercial";
  metricCode: AnalyticsMetricCode;
  valueBand: AnalyticsValueBand;
  publishedAt: string;
}
