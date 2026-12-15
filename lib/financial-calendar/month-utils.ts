import {
  parseFinancialDate,
  addFinancialDays,
} from "./date-utils";

export function shiftFinancialMonth(
  month: string,
  offset: number
): string {
  if (
    !/^\d{4}-\d{2}$/.test(month) ||
    !Number.isSafeInteger(offset) ||
    Math.abs(offset) > 120
  ) {
    throw new Error("INVALID_MONTH");
  }

  const date = parseFinancialDate(`${month}-01`);

  date.setUTCMonth(
    date.getUTCMonth() + offset
  );

  const result = date.toISOString().slice(0, 7);

  parseFinancialDate(`${result}-01`);

  return result;
}

export function getFinancialCalendarRange(
  month: string
): { startDate: string; endDate: string } {

  const firstDate = `${month}-01`;
  const first = parseFinancialDate(firstDate);

  const weekday = (first.getUTCDay() + 6) % 7;

  const startDate = addFinancialDays(
    firstDate,
    -weekday
  );

  return {
    startDate,
    endDate: addFinancialDays(startDate, 41),
  };
}
