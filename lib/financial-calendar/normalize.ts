import type {
  FinancialCalendarEvent,
} from "./types";

import { toFinancialCents } from "./money";
import { parseFinancialDate } from "./date-utils";
import { getOutstandingCents } from "./outstanding";

const UUID =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const PROJECTED_ID =
  /^projected:([0-9a-f-]{36}):(\d{4}-\d{2}-\d{2})$/i;

export function normalizePlanningEvent(
  value: unknown,
  bookId: string
): FinancialCalendarEvent {
  if (!value || typeof value !== "object") {
    throw new Error("INVALID_PLANNING_EVENT");
  }

  const row = value as Record<string, unknown>;

  if (
    typeof row.id !== "string" ||
    row.book_id !== bookId ||
    typeof row.title !== "string" ||
    typeof row.category !== "string" ||
    typeof row.due_date !== "string" ||
    typeof row.is_projected !== "boolean" ||
    (row.bill_type !== "income" &&
     row.bill_type !== "expense") ||
    (row.status !== "pending" &&
     row.status !== "partially_paid") ||
    (typeof row.amount !== "number" &&
     typeof row.amount !== "string") ||
    (typeof row.paid_amount !== "number" &&
     typeof row.paid_amount !== "string")
  ) {
    throw new Error("INVALID_PLANNING_EVENT");
  }

  parseFinancialDate(row.due_date);

  if (row.is_projected) {
    const match = PROJECTED_ID.exec(row.id);

    if (
      !match ||
      !UUID.test(match[1]) ||
      match[2] !== row.due_date ||
      row.status !== "pending"
    ) {
      throw new Error("INVALID_PROJECTED_EVENT");
    }
  } else if (!UUID.test(row.id)) {
    throw new Error("INVALID_PLANNING_EVENT");
  }

  const event: FinancialCalendarEvent = {
    id: row.id,
    bookId,
    title: row.title,
    category: row.category,
    type: row.bill_type,
    status: row.status,
    dueDate: row.due_date,
    amountCents: toFinancialCents(row.amount),
    paidCents: toFinancialCents(row.paid_amount),
    isProjected: row.is_projected,
  };

  if (
    getOutstandingCents(event) <= 0 ||
    (event.status === "pending" &&
     event.paidCents !== 0) ||
    (event.status === "partially_paid" &&
     event.paidCents <= 0)
  ) {
    throw new Error("INVALID_PLANNING_BALANCE");
  }

  return event;
}
