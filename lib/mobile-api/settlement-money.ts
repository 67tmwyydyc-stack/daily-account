import { mobileAmountCents } from "./money";

export function nonnegativeCents(value: unknown) {
  if (
    typeof value !== "string" &&
    typeof value !== "number"
  ) {
    throw new Error("INVALID_AMOUNT");
  }

  if (/^0+(\.0{1,2})?$/.test(String(value))) {
    return 0;
  }

  return mobileAmountCents(value);
}

export function signedCents(value: unknown) {
  if (
    typeof value !== "string" &&
    typeof value !== "number"
  ) {
    throw new Error("INVALID_AMOUNT");
  }

  const text = String(value);

  return text.startsWith("-")
    ? -nonnegativeCents(text.slice(1))
    : nonnegativeCents(text);
}