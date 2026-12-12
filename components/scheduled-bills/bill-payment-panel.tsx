"use client";

import type { ScheduledBill } from "@/lib/scheduled-bills/config";
import { canRecordBillPayment } from "@/lib/scheduled-bills/payment-totals";
import BillPaymentForm from "./bill-payment-form";
import BillPaymentHistory from "./bill-payment-history";

type Props = {
  bill: ScheduledBill;
  language: "zh" | "en" | "ms";
  onSaved: () => void;
};

export default function BillPaymentPanel({
  bill,
  language,
  onSaved,
}: Props) {
  const key = `${bill.id}:${bill.updated_at}`;

  return (
    <div className="space-y-4">
      {canRecordBillPayment(bill) && (
        <BillPaymentForm
          key={`form:${key}`}
          bill={bill}
          language={language}
          onSaved={onSaved}
        />
      )}

      <BillPaymentHistory
        key={`history:${key}`}
        bookId={bill.book_id}
        billId={bill.id}
        language={language}
      />
    </div>
  );
}
