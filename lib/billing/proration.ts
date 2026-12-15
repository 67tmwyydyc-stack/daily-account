export function calculateProratedPrice(
  fullPriceCents: number,
  periodStartMs: number,
  periodEndMs: number,
  effectiveAtMs: number
): number {
  const values = [
    fullPriceCents,
    periodStartMs,
    periodEndMs,
    effectiveAtMs,
  ];

  if (
    values.some(
      value => !Number.isSafeInteger(value)
    ) ||
    fullPriceCents < 0 ||
    fullPriceCents > 100000000 ||
    periodEndMs <= periodStartMs ||
    effectiveAtMs < periodStartMs ||
    effectiveAtMs > periodEndMs
  ) {
    throw new Error("INVALID_PRORATION_INPUT");
  }

  const duration =
    BigInt(periodEndMs) - BigInt(periodStartMs);

  const remaining =
    BigInt(periodEndMs) - BigInt(effectiveAtMs);

  const numerator =
    BigInt(fullPriceCents) * remaining;

  return Number(
    (numerator + duration - BigInt(1)) / duration
  );
}
