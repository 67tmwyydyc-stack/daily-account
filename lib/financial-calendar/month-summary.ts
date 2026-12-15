import {
  addFinancialCents,
} from "./money";

import {
  parseFinancialDate,
} from "./date-utils";

import {
  getOutstandingCents,
} from "./outstanding";

import type {
  FinancialCalendarEvent,
  FinancialMonthSummary,
} from "./types";

export function summarizeFinancialMonth(
  month: string,
  today: string,
  events: FinancialCalendarEvent[]
): FinancialMonthSummary {

  parseFinancialDate(`${month}-01`);
  parseFinancialDate(today);

  const result: FinancialMonthSummary = {
    incomeCents: 0,
    expenseCents: 0,
    netCents: 0,
    overdueIncomeCents: 0,
    overdueExpenseCents: 0,
    pendingCount: 0,
  };

  for (const event of events) {
    parseFinancialDate(event.dueDate);

    const remaining = getOutstandingCents(event);

    if (remaining === 0) continue;

    if (event.dueDate < today) {
      if (event.type === "income") {
        result.overdueIncomeCents =
          addFinancialCents(
            result.overdueIncomeCents,
            remaining
          );
      } else {
        result.overdueExpenseCents =
          addFinancialCents(
            result.overdueExpenseCents,
            remaining
          );
      }
    }

    if (!event.dueDate.startsWith(`${month}-`)) {
      continue;
    }

    result.pendingCount++;

    if (event.type === "income") {
      result.incomeCents = addFinancialCents(
        result.incomeCents,
        remaining
      );
    } else {
      result.expenseCents = addFinancialCents(
        result.expenseCents,
        remaining
      );
    }
  }

  result.netCents = addFinancialCents(
    result.incomeCents,
    -result.expenseCents
  );

  return result;
}
