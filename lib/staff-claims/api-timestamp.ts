import { isFinancialTimestamp } from "../finance/timestamp";

export function requireClaimTimestamp(value: unknown): string {
  if (!isFinancialTimestamp(value)) throw new Error("INVALID_CLAIM_TIMESTAMP");
  return value;
}
