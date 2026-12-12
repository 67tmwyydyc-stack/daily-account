"use client";

import type {
  ScheduledBill,
} from "@/lib/scheduled-bills/config";

import {
  getBillPaymentTotals,
} from "@/lib/scheduled-bills/payment-totals";

import {
  billPaymentTranslations,
} from "@/lib/scheduled-bills/payment-translations";

type Props = {
  bill: ScheduledBill;
  language: "zh" | "en" | "ms";
};

export default function BillPaymentSummary({
  bill,
  language,
}: Props) {
  const t = billPaymentTranslations[language];

  const totals = getBillPaymentTotals(bill);

  const rows = [
    {
      label: t.total,
      amount: totals.totalAmount,
      color: "text-gray-900",
    },
    {
      label: t.paid,
      amount: totals.paidAmount,
      color: "text-emerald-700",
    },
    {
      label: t.remaining,
      amount: totals.remainingAmount,
      color: "text-red-600",
    },
  ];

  return (
    <div className="space-y-4 rounded-xl border border-gray-200 bg-white p-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {rows.map((row) => (
          <div key={row.label}>
            <p className="text-xs text-gray-500">
              {row.label}
            </p>

            <p className={
              "break-all text-lg font-bold tabular-nums " +
              row.color
            }>
              RM {row.amount.toLocaleString("en-MY", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </p>
          </div>
        ))}
      </div>

      <div
        role="progressbar"
        aria-label={t.paid}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(totals.progress)}
        className="h-2 overflow-hidden rounded-full bg-gray-100"
      >
        <div
          className="h-full rounded-full bg-[#174D3B]"
          style={{ width: `${totals.progress}%` }}
        />
      </div>
    </div>
  );
}
