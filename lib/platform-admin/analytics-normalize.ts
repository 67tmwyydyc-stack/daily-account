import { isFinancialTimestamp } from "../finance/timestamp";
﻿import type {
  PlatformAnalyticsPublication,
  AnalyticsMetricCode,
  AnalyticsValueBand,
} from "./analytics-types";

export function normalizeAnalyticsPublications(
  value: unknown
): PlatformAnalyticsPublication[] {
  if (!Array.isArray(value) || value.length > 24) {
    throw new Error("INVALID_ANALYTICS_RESPONSE");
  }

  const seen = new Set<string>();

  return value.map(item => {
    if (
      !item ||
      typeof item !== "object" ||
      Array.isArray(item)
    ) {
      throw new Error("INVALID_ANALYTICS_ITEM");
    }

    const row = item as Record<string, unknown>;

    const allowedKeys = [
      "period_month",
      "cohort_code",
      "metric_code",
      "value_band",
      "published_at",
    ];

    if (
      Object.keys(row).some(
        key => !allowedKeys.includes(key)
      )
    ) {
      throw new Error("UNEXPECTED_ANALYTICS_FIELD");
    }

    if (
      typeof row.period_month !== "string" ||
      !/^\d{4}-(0[1-9]|1[0-2])-01$/.test(
        row.period_month
      ) ||
      row.cohort_code !== "commercial" ||
      typeof row.metric_code !== "string" || !["active_book_band","settlement_activity_band"]
        .includes(row.metric_code) ||
      typeof row.value_band !== "string" || !["30-49","50-99","100-249","250-499","500-999","1000+"]
        .includes(row.value_band) ||
      typeof row.published_at !== "string" ||
      !isFinancialTimestamp(row.published_at)
    ) {
      throw new Error("INVALID_ANALYTICS_ITEM");
    }

    const key = `${row.period_month}:${row.metric_code}`;

    if (seen.has(key)) {
      throw new Error("DUPLICATE_ANALYTICS_ITEM");
    }

    seen.add(key);

    return {
      periodMonth: row.period_month,
      cohortCode: "commercial",
      metricCode: row.metric_code as AnalyticsMetricCode,
      valueBand: row.value_band as AnalyticsValueBand,
      publishedAt: row.published_at,
    };
  });
}
