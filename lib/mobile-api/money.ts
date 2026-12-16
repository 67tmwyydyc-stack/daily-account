export function mobileAmountCents(
  input: unknown
): number {
  if (
    typeof input !== "number" &&
    typeof input !== "string"
  ) {
    throw new Error("INVALID_AMOUNT");
  }

  const text = String(input);

  if (!/^\d{1,12}(\.\d{1,2})?$/.test(text)) {
    throw new Error("INVALID_AMOUNT");
  }

  const [whole, decimal = ""] = text.split(".");

  const cents =
    Number(whole) * 100 +
    Number(decimal.padEnd(2, "0"));

  if (!Number.isSafeInteger(cents) || cents <= 0) {
    throw new Error("INVALID_AMOUNT");
  }

  return cents;
}