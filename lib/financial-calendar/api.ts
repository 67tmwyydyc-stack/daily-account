import { createClient } from "@/lib/supabase/client";
import { normalizePlanningEvent } from "./normalize";
import { parseFinancialDate } from "./date-utils";

import type {
  FinancialCalendarEvent,
} from "./types";

export type FinancialPlanningSnapshot = {
  bookId: string;
  today: string;
  endDate: string;
  events: FinancialCalendarEvent[];
};

const UUID =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function getFinancialPlanningEvents(
  bookId: string,
  endDate: string
): Promise<FinancialPlanningSnapshot> {

  if (!UUID.test(bookId)) {
    throw new Error("INVALID_BOOK_ID");
  }

  bookId = bookId.toLowerCase();

  parseFinancialDate(endDate);

  const supabase = createClient();

  const { data, error } = await supabase.rpc(
    "get_financial_planning_events",
    {
      p_book_id: bookId,
      p_end_date: endDate,
    }
  );

  if (error || !data) {
    const allowed = [
      "AUTH_REQUIRED",
      "BOOK_ACCESS_DENIED",
      "INVALID_PLANNING_RANGE",
      "PLANNING_DATA_LIMIT",
    ];

    throw new Error(
      error && allowed.includes(error.message)
        ? error.message
        : "PLANNING_LOAD_FAILED"
    );
  }

  if (
    data.book_id !== bookId ||
    data.end_date !== endDate ||
    typeof data.today !== "string" ||
    !Array.isArray(data.events) ||
    data.events.length > 10000
  ) {
    throw new Error("INVALID_PLANNING_RESPONSE");
  }

  parseFinancialDate(data.today);

  const seen = new Set<string>();

  const events = data.events.map((row: unknown) => {
    const event = normalizePlanningEvent(row, bookId);

    if (
      seen.has(event.id) ||
      event.dueDate > endDate
    ) {
      throw new Error("INVALID_PLANNING_RESPONSE");
    }

    seen.add(event.id);

    return event;
  });

  return {
    bookId,
    today: data.today,
    endDate,
    events,
  };
}
