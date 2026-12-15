import { getFinancialPlanningEvents } from "./api";
import { buildFinancialCalendar } from "./calendar-engine";
import { summarizeFinancialMonth } from "./month-summary";
import { getFinancialCalendarRange } from "./month-utils";

import {
  getMalaysiaToday,
} from "./date-utils";

export async function loadFinancialCalendar(
  bookId: string,
  month: string
) {
  const range = getFinancialCalendarRange(month);

  const today = getMalaysiaToday();

  const queryEndDate =
    range.endDate > today
      ? range.endDate
      : today;

  const snapshot = await getFinancialPlanningEvents(
    bookId,
    queryEndDate
  );

  if (snapshot.today !== today) {
    throw new Error("PLANNING_DATE_CHANGED");
  }

  const days = buildFinancialCalendar(
    month,
    snapshot.today,
    snapshot.events
  );

  const summary = summarizeFinancialMonth(
    month,
    snapshot.today,
    snapshot.events
  );

  return {
    bookId: snapshot.bookId,
    today: snapshot.today,
    month,
    days,
    summary,
    events: snapshot.events.filter(
      event =>
        event.dueDate >= range.startDate &&
        event.dueDate <= range.endDate
    ),
  };
}
