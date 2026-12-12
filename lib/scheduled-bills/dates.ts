import { BILL_TIME_ZONE } from "./config";

const DAY_MS = 86400000;

export function getMalaysiaToday(
  now = new Date()
): string {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: BILL_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);

  const year = parts.find(
    (part) => part.type === "year"
  )?.value;

  const month = parts.find(
    (part) => part.type === "month"
  )?.value;

  const day = parts.find(
    (part) => part.type === "day"
  )?.value;

  if (!year || !month || !day) {
    throw new Error("INVALID_DATE");
  }

  return `${year}-${month}-${day}`;
}

export function isValidBillDate(
  value: string
): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  if (value.startsWith("0000-")) {
    return false;
  }

  const parsed = new Date(
    `${value}T00:00:00.000Z`
  );

  return (
    Number.isFinite(parsed.getTime()) &&
    parsed.toISOString().slice(0, 10) === value
  );
}

export function getBillDaysRemaining(
  dueDate: string,
  today = getMalaysiaToday()
): number {
  if (
    !isValidBillDate(dueDate) ||
    !isValidBillDate(today)
  ) {
    throw new Error("INVALID_BILL_DATE");
  }

  const due = Date.parse(
    `${dueDate}T00:00:00.000Z`
  );

  const current = Date.parse(
    `${today}T00:00:00.000Z`
  );

  return Math.round(
    (due - current) / DAY_MS
  );
}

export function getBillDueState(
  dueDate: string
): "overdue" | "today" | "upcoming" {
  const days = getBillDaysRemaining(dueDate);

  if (days < 0) return "overdue";

  if (days === 0) return "today";

  return "upcoming";
}