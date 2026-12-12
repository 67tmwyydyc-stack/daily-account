"use client";

import { parseBillPaymentCents } from "@/lib/scheduled-bills/payment-validation";


import { useRef, useState } from "react";
import type { ScheduledBill } from "@/lib/scheduled-bills/config";
import { getBillPaymentTotals } from "@/lib/scheduled-bills/payment-totals";
import { recordBillPayment } from "@/lib/scheduled-bills/payment-api";
import { paymentUi } from "@/lib/scheduled-bills/payment-ui";
import { billPaymentTranslations } from "@/lib/scheduled-bills/payment-translations";
import { BILL_PAYMENT_ENABLED } from "@/lib/scheduled-bills/payment-feature";
import {
  getMalaysiaDate,

  isValidTransactionDate,
} from "@/lib/transactions/config";
import PaymentAccountSelect from "./payment-account-select";

type Props = {
  bill: ScheduledBill;
  language: "zh" | "en" | "ms";
  onSaved: () => void;
};

export default function BillPaymentForm({
  bill,
  language,
  onSaved,
}: Props) {
  const t = paymentUi[language];
  const x = billPaymentTranslations[language];
  const totals = getBillPaymentTotals(bill);

  const [amount, setAmount] = useState(
    totals.remainingAmount.toFixed(2)
  );
  const [date, setDate] = useState(getMalaysiaDate);
  const [account, setAccount] = useState("");
  const [busy, setBusy] = useState(false);
  const [uncertain, setUncertain] = useState(false);
  const [error, setError] = useState("");

  const running = useRef(false);

  const cents = parseBillPaymentCents(amount);

  const valid =
    cents !== null &&
    cents <= totals.remainingCents &&
    !!account &&
    isValidTransactionDate(date) &&
    date <= getMalaysiaDate();

  const locked = busy || uncertain;

  async function submit() {
    if (
      !BILL_PAYMENT_ENABLED ||
      !valid ||
      running.current ||
      uncertain
    ) return;

    running.current = true;
    setBusy(true);
    setError("");

    try {
      await recordBillPayment({
        bookId: bill.book_id,
        billId: bill.id,
        fundAccountId: account,
        amount,
        paymentDate: date,
        requestId: crypto.randomUUID(),
        expectedUpdatedAt: bill.updated_at,
      });
    } catch {
      setUncertain(true);
      setError(t.uncertain);
      return;
    } finally {
      running.current = false;
      setBusy(false);
    }

    onSaved();
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        void submit();
      }}
      className="space-y-4 rounded-2xl border border-gray-200 bg-white p-4"
    >
      <h3 className="font-bold text-[#174D3B]">
        {t.title}
      </h3>

      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          disabled={locked}
          onClick={() =>
            setAmount(totals.remainingAmount.toFixed(2))
          }
          className="rounded-xl border border-emerald-200 p-3 text-sm text-[#174D3B]"
        >
          {t.full}
        </button>

        <button
          type="button"
          disabled={locked}
          onClick={() => setAmount("")}
          className="rounded-xl border border-gray-200 p-3 text-sm"
        >
          {t.partial}
        </button>
      </div>

      <label className="block text-sm font-medium">
        {t.amount}
        <div className="mt-2 flex items-center gap-2 rounded-xl border border-gray-200 p-3">
          <span className="text-gray-500">RM</span>
          <input
            required
            inputMode="decimal"
            value={amount}
            maxLength={12}
            disabled={locked}
            onChange={(e) => setAmount(e.target.value)}
            className="min-w-0 flex-1 text-lg font-bold outline-none"
          />
        </div>
      </label>

      <label className="block text-sm font-medium">
        {t.date}
        <input
          required
          type="date"
          max={getMalaysiaDate()}
          value={date}
          disabled={locked}
          onChange={(e) => {
            setDate(e.target.value);
            setAccount("");
          }}
          className="mt-2 block w-full rounded-xl border border-gray-200 p-3"
        />
      </label>

      <PaymentAccountSelect
        bookId={bill.book_id}
        date={date}
        value={account}
        language={language}
        disabled={locked}
        onChange={setAccount}
      />

      <p className="text-xs text-gray-500">
        {x.notice}
      </p>

      {!BILL_PAYMENT_ENABLED && (
        <p className="text-sm text-amber-700">
          {t.disabled}
        </p>
      )}

      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={
          !BILL_PAYMENT_ENABLED ||
          !valid ||
          locked
        }
        className="w-full rounded-xl bg-[#174D3B] p-3 font-semibold text-white disabled:opacity-40"
      >
        {busy
          ? x.recording
          : bill.bill_type === "expense"
            ? x.confirmPayment
            : x.confirmReceipt}
      </button>
    </form>
  );
}
