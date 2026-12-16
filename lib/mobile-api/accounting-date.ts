import {
  getMalaysiaDate,
  isValidTransactionDate,
} from "@/lib/transactions/config";

export function requireAccountingDate(value: string) {
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(value) ||
    !isValidTransactionDate(value) ||
    value > getMalaysiaDate()
  ) {
    throw new Error("INVALID_DATE");
  }

  return value;
}