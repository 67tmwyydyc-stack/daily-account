import type { ScheduledBill } from "./config";

import {
  parseAmountToCents,
} from "@/lib/transactions/config";

export function getBillPaymentTotals(
  bill: ScheduledBill
) {
  if (
    (typeof bill.amount !== "string" && typeof bill.amount !== "number") ||
    (typeof bill.paid_amount !== "string" && typeof bill.paid_amount !== "number")
  ) throw new Error("INVALID_BILL_TOTALS");

  const total = parseAmountToCents(
    String(bill.amount)
  );

  const paid =
    /^0{1,9}(\.0{1,2})?$/.test(String(bill.paid_amount))
      ? 0
      : parseAmountToCents(
          String(bill.paid_amount)
        );

  if (
    total === null ||
    paid === null ||
    paid > total
  ) {
    throw new Error("INVALID_BILL_TOTALS");
  }

  return {
    totalCents: total,
    paidCents: paid,
    remainingCents: total - paid,
    totalAmount: total / 100,
    paidAmount: paid / 100,
    remainingAmount: (total - paid) / 100,
    progress: (paid / total) * 100,
  };
}

export function canRecordBillPayment(
  bill: ScheduledBill
): boolean {
  return (
    (
      bill.status === "pending" ||
      bill.status === "partially_paid"
    ) &&
    getBillPaymentTotals(bill).remainingCents > 0
  );
}
