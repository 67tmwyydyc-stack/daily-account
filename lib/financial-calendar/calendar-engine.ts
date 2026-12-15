import {
  addFinancialDays,
  parseFinancialDate,
} from "./date-utils";

import {
  addFinancialCents,
} from "./money";

import {
  getOutstandingCents,
} from "./outstanding";

import type {
  FinancialCalendarDay,
  FinancialCalendarEvent,
} from "./types";

export function buildFinancialCalendar(
  month: string,
  today: string,
  events: FinancialCalendarEvent[]
): FinancialCalendarDay[] {

  if (!/^\d{4}-\d{2}$/.test(month)) {
    throw new Error("INVALID_CALENDAR_MONTH");
  }

  parseFinancialDate(today);

  const firstDate = `${month}-01`;
  const first = parseFinancialDate(firstDate);

  const weekday = (first.getUTCDay() + 6) % 7;

  const start = addFinancialDays(
    firstDate,
    -weekday
  );

  const grouped = new Map<
    string,
    {
      income: number;
      expense: number;
      count: number;
    }
  >();

  for (const event of events) {
    parseFinancialDate(event.dueDate);

    const remaining = getOutstandingCents(event);

    if (remaining === 0) continue;

    const current = grouped.get(event.dueDate) ?? {
      income: 0,
      expense: 0,
      count: 0,
    };

    if (event.type === "income") {
      current.income = addFinancialCents(
        current.income,
        remaining
      );
    } else {
      current.expense = addFinancialCents(
        current.expense,
        remaining
      );
    }

    current.count++;

    grouped.set(event.dueDate, current);
  }

  return Array.from({ length: 42 }, (_, index) => {
    const date = addFinancialDays(start, index);
    const totals = grouped.get(date);

    return {
      date,
      day: Number(date.slice(8, 10)),
      isCurrentMonth: date.startsWith(`${month}-`),
      isToday: date === today,
      incomeCents: totals?.income ?? 0,
      expenseCents: totals?.expense ?? 0,
      eventCount: totals?.count ?? 0,
    };
  });
}
