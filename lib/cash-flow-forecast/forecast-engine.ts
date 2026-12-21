import {
  addFinancialDays,
  parseFinancialDate,
} from "@/lib/financial-calendar/date-utils";

import {
  addFinancialCents,
} from "@/lib/financial-calendar/money";

import {
  getOutstandingCents,
} from "@/lib/financial-calendar/outstanding";

import type {
  FinancialCalendarEvent,
} from "@/lib/financial-calendar/types";

import type {
  ForecastPeriod,
} from "./config";

import type {
  CashFlowForecast,
  ForecastScenario,
  ForecastDay,
} from "./types";

export function buildCashFlowForecast(input: {
  today: string;
  period: ForecastPeriod;
  openingBalanceCents: number;
  events: FinancialCalendarEvent[];
  scenario: ForecastScenario;
}): CashFlowForecast {

  const {
    today,
    period,
    openingBalanceCents,
    events,
    scenario,
  } = input;

  parseFinancialDate(today);

  if (![7, 30, 90].includes(period)) {
    throw new Error("INVALID_FORECAST_PERIOD");
  }

  if (
    scenario !== "expected" &&
    scenario !== "conservative"
  ) {
    throw new Error("INVALID_FORECAST_SCENARIO");
  }

  if (!Number.isSafeInteger(openingBalanceCents)) {
    throw new Error("INVALID_OPENING_BALANCE");
  }

  const endDate = addFinancialDays(
    today,
    period - 1
  );

  const grouped = new Map<
    string,
    { income: number; expense: number }
  >();

  let overdueIncomeCents = 0;
  let overdueExpenseCents = 0;

  const ids = new Set<string>();
  for (const event of events) {
    if (!event.bookId || event.bookId !== events[0].bookId || !event.id || ids.has(event.id) ||
        (event.type !== "income" && event.type !== "expense") ||
        !["pending", "partially_paid", "paid", "cancelled"].includes(event.status)) {
      throw new Error("INVALID_FORECAST_EVENT");
    }
    ids.add(event.id);
    parseFinancialDate(event.dueDate);

    const remaining = getOutstandingCents(event);

    if (remaining === 0) continue;

    if (event.dueDate > endDate) continue;

    let date = event.dueDate;

    if (date < today) {
      if (event.type === "income") {
        overdueIncomeCents = addFinancialCents(
          overdueIncomeCents,
          remaining
        );
      } else {
        overdueExpenseCents = addFinancialCents(
          overdueExpenseCents,
          remaining
        );
      }

      date = today;
    }

    const totals = grouped.get(date) ?? {
      income: 0,
      expense: 0,
    };

    if (event.type === "income") {
      if (scenario === "expected") {
        totals.income = addFinancialCents(
          totals.income,
          remaining
        );
      }
    } else {
      totals.expense = addFinancialCents(
        totals.expense,
        remaining
      );
    }

    grouped.set(date, totals);
  }

  const days: ForecastDay[] = [];

  let balance = openingBalanceCents;
  let lowestBalanceCents = balance;
  let totalIncomeCents = 0;
  let totalExpenseCents = 0;

  let firstShortfallDate: string | null =
    balance < 0 ? today : null;

  for (let i = 0; i < period; i++) {
    const date = addFinancialDays(today, i);

    const totals = grouped.get(date) ?? {
      income: 0,
      expense: 0,
    };

    totalIncomeCents = addFinancialCents(
      totalIncomeCents,
      totals.income
    );

    totalExpenseCents = addFinancialCents(
      totalExpenseCents,
      totals.expense
    );

    const net = addFinancialCents(
      totals.income,
      -totals.expense
    );

    balance = addFinancialCents(balance, net);

    lowestBalanceCents = Math.min(
      lowestBalanceCents,
      balance
    );

    if (balance < 0 && !firstShortfallDate) {
      firstShortfallDate = date;
    }

    days.push({
      date,
      expectedIncomeCents: totals.income,
      expectedExpenseCents: totals.expense,
      closingBalanceCents: balance,
      hasShortfall: balance < 0,
    });
  }

  return {
    period,
    scenario,
    startDate: today,
    endDate,
    openingBalanceCents,
    totalIncomeCents,
    totalExpenseCents,
    closingBalanceCents: balance,
    lowestBalanceCents,
    firstShortfallDate,
    overdueIncomeCents,
    overdueExpenseCents,
    days,
  };
}
