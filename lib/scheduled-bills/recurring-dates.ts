import type { BillFrequency } from "./recurring-config";
import { isValidBillDate } from "./dates";

export function getNextRecurringDate(
  currentDate: string,
  frequency: BillFrequency,
  anchorDay: number
): string {
  if (
    !isValidBillDate(currentDate) ||
    currentDate < "1900-01-01" ||
    !Number.isInteger(anchorDay) ||
    anchorDay < 1 ||
    anchorDay > 31
  ) {
    throw new Error("INVALID_RECURRING_DATE");
  }

  const [year, month, day] =
    currentDate.split("-").map(Number);

  let result: Date;

  if (frequency === "weekly") {
    result = new Date(
      Date.UTC(year, month - 1, day + 7)
    );
  } else {
    const increments = {
      monthly: 1,
      quarterly: 3,
      yearly: 12,
    } as const;

    const increment = increments[frequency];

    if (!increment) {
      throw new Error("INVALID_FREQUENCY");
    }

    const target = new Date(
      Date.UTC(year, month - 1 + increment, 1)
    );

    const targetYear = target.getUTCFullYear();
    const targetMonth = target.getUTCMonth();

    const lastDay = new Date(
      Date.UTC(targetYear, targetMonth + 1, 0)
    ).getUTCDate();

    result = new Date(
      Date.UTC(
        targetYear,
        targetMonth,
        Math.min(anchorDay, lastDay)
      )
    );
  }

  if (
    !Number.isFinite(result.getTime()) ||
    result.getUTCFullYear() > 9999
  ) {
    throw new Error("DATE_LIMIT_REACHED");
  }

  return result.toISOString().slice(0, 10);
}
