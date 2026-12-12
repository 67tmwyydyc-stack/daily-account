"use client";

import { useRef, useState } from "react";
import type { FormEvent } from "react";

import {
  type BillType,
  type ScheduledBill,
  MAX_BILL_AMOUNT,
} from "@/lib/scheduled-bills/config";

import {
  createScheduledBill,
  updateScheduledBill,
} from "@/lib/scheduled-bills/api";

import {
  getMalaysiaToday,
  isValidBillDate,
} from "@/lib/scheduled-bills/dates";

import {
  scheduledBillTranslations,
} from "@/lib/scheduled-bills/translations";

type Props = {
  bookId: string;
  billType: BillType;
  language: "zh" | "en" | "ms";
  bill?: ScheduledBill;
  onSaved: () => void;
  onCancel: () => void;
};

export default function BillForm({
  bookId,
  billType,
  language,
  bill,
  onSaved,
  onCancel,
}: Props) {
  const t = scheduledBillTranslations[language];

  const [title, setTitle] = useState(bill?.title ?? "");
  const [category, setCategory] = useState(bill?.category ?? "");
  const [amount, setAmount] = useState(
    bill ? Number(bill.amount).toFixed(2) : ""
  );

  const [dueDate, setDueDate] = useState(
    bill?.due_date ?? getMalaysiaToday()
  );

  const [notes, setNotes] = useState(bill?.notes ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const running = useRef(false);

  const fieldClass =
    "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100";

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (running.current) return;

    const value = Number(amount);

    if (
      !title.trim() ||
      !category.trim() ||
      !/^\d+(\.\d{1,2})?$/.test(amount) ||
      !Number.isFinite(value) ||
      value <= 0 ||
      value > MAX_BILL_AMOUNT ||
      !isValidBillDate(dueDate)
    ) {
      setError(t.failed);
      return;
    }

    running.current = true;
    setBusy(true);
    setError("");

    try {
      const input = {
        title: title.trim(),
        category: category.trim(),
        amount: value,
        due_date: dueDate,
        notes: notes.trim(),
      };

      if (bill) {
        await updateScheduledBill(bill, input);
      } else {
        await createScheduledBill({
          ...input,
          book_id: bookId,
          bill_type: billType,
        });
      }

      onSaved();
    } catch {
      setError(t.failed);
    } finally {
      running.current = false;
      setBusy(false);
    }
  }

  return (
    <form
      onSubmit={submit}
      className="space-y-4 rounded-2xl border border-gray-200 bg-white p-5"
    >
      <h2 className="text-lg font-semibold text-gray-900">
        {bill
          ? t.billName
          : billType === "expense"
            ? t.addPayment
            : t.addReceipt}
      </h2>

      <fieldset disabled={busy} className="space-y-4">
        <label className="block space-y-1">
          <span className="text-sm font-medium text-gray-700">
            {t.billName}
          </span>
          <input
            className={fieldClass}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={150}
            required
          />
        </label>

        <label className="block space-y-1">
          <span className="text-sm font-medium text-gray-700">
            {t.category}
          </span>
          <input
            className={fieldClass}
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            maxLength={80}
            required
          />
        </label>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block space-y-1">
            <span className="text-sm font-medium text-gray-700">
              {t.amount} (RM)
            </span>
            <input
              className={fieldClass}
              inputMode="decimal"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
              required
            />
          </label>

          <label className="block space-y-1">
            <span className="text-sm font-medium text-gray-700">
              {t.dueDate}
            </span>
            <input
              type="date"
              className={fieldClass}
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              required
            />
          </label>
        </div>

        <label className="block space-y-1">
          <span className="text-sm font-medium text-gray-700">
            {t.notes}
          </span>
          <textarea
            className={fieldClass}
            rows={3}
            maxLength={2000}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </label>
      </fieldset>

      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={busy}
          className="flex-1 rounded-xl bg-[#174D3B] px-4 py-3 text-sm font-semibold text-white disabled:opacity-50"
        >
          {busy ? "..." : t.save}
        </button>

        <button
          type="button"
          disabled={busy}
          onClick={onCancel}
          className="rounded-xl border border-gray-200 px-5 py-3 text-sm text-gray-700"
        >
          {t.cancel}
        </button>
      </div>
    </form>
  );
}