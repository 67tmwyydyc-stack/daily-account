"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";

import FinancialCalendarClient from "./financial-calendar-client";

import CashFlowForecastClient from "@/components/cash-flow-forecast/cash-flow-forecast-client";

import {
  financialPlanningTranslations,
} from "@/lib/financial-calendar/translations";

import {
  FINANCIAL_PLANNING_FEATURES,
} from "@/lib/cash-flow-forecast/config";

export default function FinancialPlanningClient({
  bookId,
  language,
}: {
  bookId: string;
  language: "zh" | "en" | "ms";
}) {
  const searchParams = useSearchParams();

  const [tab, setTab] = useState<"calendar" | "forecast">(
    searchParams.get("tab") === "forecast"
      ? "forecast"
      : "calendar"
  );

  const t = financialPlanningTranslations[language];

  const calendarEnabled: boolean =
    FINANCIAL_PLANNING_FEATURES.calendar;

  const forecastEnabled: boolean =
    FINANCIAL_PLANNING_FEATURES.cashFlowForecast;

  if (!calendarEnabled && !forecastEnabled) {
    return null;
  }

  const activeTab =
    tab === "calendar" && calendarEnabled
      ? "calendar"
      : forecastEnabled
        ? "forecast"
        : "calendar";

  return (
    <section className="space-y-5">
      <div className="flex gap-2 rounded-2xl bg-slate-100 p-1">
        {calendarEnabled && (
          <button
            type="button"
            onClick={() => setTab("calendar")}
            className={
              activeTab === "calendar"
                ? "flex-1 rounded-xl bg-white p-3 font-semibold text-emerald-700"
                : "flex-1 rounded-xl p-3 text-sm"
            }
          >
            {t.calendar}
          </button>
        )}

        {forecastEnabled && (
          <button
            type="button"
            onClick={() => setTab("forecast")}
            className={
              activeTab === "forecast"
                ? "flex-1 rounded-xl bg-white p-3 font-semibold text-emerald-700"
                : "flex-1 rounded-xl p-3 text-sm"
            }
          >
            {t.forecast}
          </button>
        )}
      </div>

      {activeTab === "calendar" ? (
        <FinancialCalendarClient
          key={bookId}
          bookId={bookId}
          language={language}
        />
      ) : (
        <CashFlowForecastClient
          key={bookId}
          bookId={bookId}
          language={language}
        />
      )}
    </section>
  );
}
