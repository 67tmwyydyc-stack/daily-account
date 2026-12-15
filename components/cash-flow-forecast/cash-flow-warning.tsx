import type {
  CashFlowForecast,
} from "@/lib/cash-flow-forecast/types";

import {
  formatFinancialCents,
} from "@/lib/financial-calendar/money";

import {
  financialPlanningTranslations,
} from "@/lib/financial-calendar/translations";

export default function CashFlowWarning({
  forecast,
  language,
}: {
  forecast: CashFlowForecast;
  language: "zh" | "en" | "ms";
}) {
  const t = financialPlanningTranslations[language];

  if (forecast.lowestBalanceCents >= 0) {
    return null;
  }

  return (
    <section
      role="status"
      className="rounded-2xl border border-red-200 bg-red-50 p-4"
    >
      <p className="font-semibold text-red-800">
        {t.shortfall}
      </p>

      <p className="mt-2 text-2xl font-bold text-red-700">
        {formatFinancialCents(
          Math.abs(forecast.lowestBalanceCents)
        )}
      </p>

      {forecast.firstShortfallDate && (
        <p className="mt-2 text-sm text-red-700">
          {forecast.firstShortfallDate}
        </p>
      )}
    </section>
  );
}
