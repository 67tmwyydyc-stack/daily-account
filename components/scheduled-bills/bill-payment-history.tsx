"use client";

import { useEffect, useState } from "react";
import {
  getBillPayments,
  type ScheduledBillPayment,
} from "@/lib/scheduled-bills/payment-api";
import { getFundAccounts } from "@/lib/fund-accounts/api";
import { paymentUi } from "@/lib/scheduled-bills/payment-ui";

type Props = {
  bookId: string;
  billId: string;
  language: "zh" | "en" | "ms";
};

export default function BillPaymentHistory({
  bookId,
  billId,
  language,
}: Props) {
  const t = paymentUi[language];

  const [rows, setRows] = useState<ScheduledBillPayment[]>([]);
  const [names, setNames] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;

    Promise.all([
      getBillPayments(bookId, billId),
      getFundAccounts(bookId),
    ])
      .then(([payments, accounts]) => {
        if (!active) return;

        setRows(payments);
        setNames(Object.fromEntries(
          accounts.map((a) => [a.id, a.name])
        ));
        setFailed(false);
        setLoading(false);
      })
      .catch(() => {
        if (!active) return;
        setRows([]);
        setNames({});
        setFailed(true);
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [bookId, billId]);

  return (
    <section className="space-y-3 rounded-xl border border-gray-200 bg-white p-4">
      <h3 className="font-semibold">
        {t.history}
      </h3>

      {loading ? (
        <p className="text-sm text-gray-500">
          {t.loading}
        </p>
      ) : failed ? (
        <p role="alert" className="text-sm text-red-600">
          {t.failed}
        </p>
      ) : rows.length === 0 ? (
        <p className="text-sm text-gray-500">
          {t.noHistory}
        </p>
      ) : (
        <div className="max-h-80 divide-y overflow-y-auto">
          {rows.map((row) => (
            <div
              key={row.id}
              className="flex items-center justify-between gap-3 py-3"
            >
              <div className="min-w-0">
                <p className="text-sm font-medium">
                  {row.payment_date}
                </p>

                <p className="break-words text-xs text-gray-500">
                  {names[row.fund_account_id] ?? row.fund_account_id}
                </p>
              </div>

              <p className="font-bold tabular-nums text-[#174D3B]">
                RM {Number(row.amount).toFixed(2)}
              </p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
