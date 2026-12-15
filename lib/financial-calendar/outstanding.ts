import type {
  FinancialCalendarEvent,
} from "./types";

export function getOutstandingCents(
  event: FinancialCalendarEvent
): number {
  if (
    !Number.isSafeInteger(event.amountCents) ||
    !Number.isSafeInteger(event.paidCents) ||
    event.amountCents <= 0 ||
    event.paidCents < 0 ||
    event.paidCents > event.amountCents
  ) {
    throw new Error("INVALID_BILL_BALANCE");
  }

  if (
    event.status === "paid" ||
    event.status === "cancelled"
  ) {
    return 0;
  }

  return event.amountCents - event.paidCents;
}

export function isOutstandingEvent(
  event: FinancialCalendarEvent
): boolean {
  return getOutstandingCents(event) > 0;
}
