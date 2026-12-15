import {
  getFinancialPlanningEvents,
} from "@/lib/financial-calendar/api";

import {
  getMalaysiaToday,
  addFinancialDays,
} from "@/lib/financial-calendar/date-utils";

import { buildCashFlowForecast } from "./forecast-engine";
import { parseOpeningBalance } from "./opening-balance";

import type { ForecastPeriod } from "./config";
import type { ForecastScenario } from "./types";

export async function loadCashFlowForecast(input: {
  bookId: string;
  period: ForecastPeriod;
  openingBalance: string;
  scenario: ForecastScenario;
}) {
  if (![7, 30, 90].includes(input.period)) {
    throw new Error("INVALID_FORECAST_PERIOD");
  }

  const today = getMalaysiaToday();

  const openingBalanceCents =
    parseOpeningBalance(input.openingBalance);

  const endDate = addFinancialDays(
    today,
    input.period - 1
  );

  const snapshot = await getFinancialPlanningEvents(
    input.bookId,
    endDate
  );

  if (snapshot.today !== today) {
    throw new Error("PLANNING_DATE_CHANGED");
  }

  const forecast = buildCashFlowForecast({
    today: snapshot.today,
    period: input.period,
    openingBalanceCents,
    events: snapshot.events,
    scenario: input.scenario,
  });

  return {
    bookId: snapshot.bookId,
    openingBalanceSource: "manual" as const,
    includesUnmaterializedRecurringBills: false,
    ...forecast,
  };
}
