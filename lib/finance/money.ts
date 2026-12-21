export function toCents(value: string | number): number {
  if (typeof value !== "string" && !Number.isFinite(value)) {
    throw new Error("INVALID_MONEY");
  }

  const text = String(value).trim();

  if (!/^-?\d{1,13}(\.\d{1,2})?$/.test(text)) {
    throw new Error("INVALID_MONEY");
  }

  const negative = text.startsWith("-");
  const unsigned = negative ? text.slice(1) : text;
  const [whole, fraction = ""] = unsigned.split(".");

  const cents =
    Number(whole) * 100 +
    Number(fraction.padEnd(2, "0"));

  if (!Number.isSafeInteger(cents)) {
    throw new Error("MONEY_OVERFLOW");
  }

  return negative ? -cents : cents;
}

export function addCents(...values: number[]): number {
  let total = 0;

  for (const value of values) {
    if (!Number.isSafeInteger(value)) {
      throw new Error("INVALID_CENTS");
    }

    total += value;

    if (!Number.isSafeInteger(total)) {
      throw new Error("MONEY_OVERFLOW");
    }
  }

  return total;
}

export function subtractCents(
  first: number,
  second: number
): number {
  if (!Number.isSafeInteger(second)) throw new Error("INVALID_CENTS");
  return addCents(first, -second);
}

export function centsToDecimal(value: number): string {
  if (!Number.isSafeInteger(value)) {
    throw new Error("INVALID_CENTS");
  }

  const negative = value < 0;
  const absolute = Math.abs(value);

  const whole = Math.floor(absolute / 100);
  const fraction = String(absolute % 100).padStart(2, "0");

  return `${negative ? "-" : ""}${whole}.${fraction}`;
}