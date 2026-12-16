import {
  toCents,
  subtractCents,
} from "./money";

export function calculateOutstanding(
  total: number | string,
  paid: number | string
) {
  const totalCents = toCents(total);
  const paidCents = toCents(paid);

  if (
    totalCents <= 0 ||
    paidCents < 0 ||
    paidCents > totalCents
  ) {
    throw new Error("INVALID_PAYMENT_BALANCE");
  }

  const outstandingCents = subtractCents(
    totalCents,
    paidCents
  );

  return {
    totalCents,
    paidCents,
    outstandingCents,
    status:
      outstandingCents === 0
        ? "paid"
        : paidCents > 0
          ? "partial"
          : "pending",
  } as const;
}