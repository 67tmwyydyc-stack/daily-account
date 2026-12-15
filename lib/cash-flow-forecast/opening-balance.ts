import {
  toFinancialCents,
  addFinancialCents,
} from "@/lib/financial-calendar/money";

export function parseOpeningBalance(
  value: string
): number {
  const cents = toFinancialCents(value);

  if (Math.abs(cents) > 99999999999) {
    throw new Error("INVALID_OPENING_BALANCE");
  }

  return cents;
}

export function calculateOpeningBalance(
  values: string[]
): number {
  if (
    values.length === 0 ||
    values.length > 1000
  ) {
    throw new Error("INVALID_BALANCE_INPUT");
  }

  return values.reduce(
    (total, value) =>
      addFinancialCents(
        total,
        parseOpeningBalance(value)
      ),
    0
  );
}
