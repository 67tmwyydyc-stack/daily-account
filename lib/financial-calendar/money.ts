export function toFinancialCents(
  value: number | string
): number {
  if (typeof value !== "string" && typeof value !== "number") {
    throw new Error("INVALID_FINANCIAL_AMOUNT");
  }
  const raw = String(value).trim();

  if (!/^-?\d{1,12}(\.\d{1,2})?$/.test(raw)) {
    throw new Error("INVALID_FINANCIAL_AMOUNT");
  }

  const negative = raw.startsWith("-");
  const unsigned = negative ? raw.slice(1) : raw;

  const [whole, fraction = ""] = unsigned.split(".");

  const cents =
    Number(whole) * 100 +
    Number(fraction.padEnd(2, "0"));

  if (!Number.isSafeInteger(cents)) {
    throw new Error("FINANCIAL_AMOUNT_OVERFLOW");
  }

  return negative ? -cents : cents;
}

export function addFinancialCents(
  left: number,
  right: number
): number {
  const result = left + right;

  if (
    !Number.isSafeInteger(left) ||
    !Number.isSafeInteger(right) ||
    !Number.isSafeInteger(result)
  ) {
    throw new Error("FINANCIAL_AMOUNT_OVERFLOW");
  }

  return result;
}

export function formatFinancialCents(
  cents: number
): string {
  if (!Number.isSafeInteger(cents)) {
    throw new Error("INVALID_FINANCIAL_CENTS");
  }

  return new Intl.NumberFormat("en-MY", {
    style: "currency",
    currency: "MYR",
  }).format(cents / 100);
}
