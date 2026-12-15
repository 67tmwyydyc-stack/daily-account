import {
  getMalaysiaToday,
} from "@/lib/financial-calendar/date-utils";

export function getCurrentClaimMonth(): string {
  return getMalaysiaToday().slice(0, 7);
}

export function validateClaimMonth(value: string): string {
  if (
    typeof value !== "string" ||
    !/^\d{4}-(0[1-9]|1[0-2])$/.test(value)
  ) {
    throw new Error("INVALID_CLAIM_MONTH");
  }

  const year = Number(value.slice(0, 4));

  if (
    year < 1900 ||
    year > 9998 ||
    value > getCurrentClaimMonth()
  ) {
    throw new Error("INVALID_CLAIM_MONTH");
  }

  return value;
}

export function getClaimMonthRange(value: string) {
  const month = validateClaimMonth(value);
  const year = Number(month.slice(0, 4));
  const monthNumber = Number(month.slice(5, 7));

  const nextMonth = new Date(
    Date.UTC(year, monthNumber, 1)
  );

  return {
    month,
    startDate: `${month}-01`,
    endExclusive: nextMonth.toISOString().slice(0, 10),
  };
}
