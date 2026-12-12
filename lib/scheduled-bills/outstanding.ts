import type { ScheduledBill } from "./config";
import { getBillPaymentTotals } from "./payment-totals";

export function getBillOutstandingAmount(
  bill: ScheduledBill
): number {
  if (
    bill.status === "cancelled" ||
    bill.status === "paid"
  ) {
    return 0;
  }

  return getBillPaymentTotals(bill).remainingAmount;
}

export function getBillDisplayAmount(
  bill: ScheduledBill
): number {
  if (
    bill.status === "pending" ||
    bill.status === "partially_paid"
  ) {
    return getBillOutstandingAmount(bill);
  }

  return getBillPaymentTotals(bill).totalAmount;
}
