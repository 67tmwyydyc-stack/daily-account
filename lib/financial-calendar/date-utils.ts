export function getMalaysiaToday(): string {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kuala_Lumpur",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const year = parts.find(p => p.type === "year")?.value;
  const month = parts.find(p => p.type === "month")?.value;
  const day = parts.find(p => p.type === "day")?.value;

  return `${year}-${month}-${day}`;
}

export function parseFinancialDate(value: string): Date {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw new Error("INVALID_FINANCIAL_DATE");
  }

  const date = new Date(`${value}T00:00:00.000Z`);

  if (
    !Number.isFinite(date.getTime()) ||
    date.toISOString().slice(0, 10) !== value
  ) {
    throw new Error("INVALID_FINANCIAL_DATE");
  }

  return date;
}

export function addFinancialDays(
  value: string,
  days: number
): string {
  if (!Number.isSafeInteger(days)) {
    throw new Error("INVALID_DAY_OFFSET");
  }

  const date = parseFinancialDate(value);

  date.setUTCDate(date.getUTCDate() + days);

  return date.toISOString().slice(0, 10);
}

export function getFinancialDayDifference(
  from: string,
  to: string
): number {
  return (
    parseFinancialDate(to).getTime() -
    parseFinancialDate(from).getTime()
  ) / 86400000;
}
