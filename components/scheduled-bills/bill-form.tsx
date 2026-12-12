"use client";

import { useRef, useState } from "react";
import type { FormEvent } from "react";
import { createBillWithOptions } from "@/lib/scheduled-bills/creation-api";
import type { BillCreationMode, BillFrequency } from "@/lib/scheduled-bills/recurring-config";
import BillCreationModeSelect from "./bill-creation-mode-select";
import BillTemplatePicker from "./bill-template-picker";
import { createRecurringBillAtomic } from "@/lib/scheduled-bills/recurring-creation-api";
import { RECURRING_BILL_ENABLED } from "@/lib/scheduled-bills/recurring-config";

import {
  type BillType,
  type ScheduledBill,
  MAX_BILL_AMOUNT,
} from "@/lib/scheduled-bills/config";

import {
  // Creation uses the atomic creation API.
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

  const [mode, setMode] = useState<BillCreationMode>("once");
  const [frequency, setFrequency] = useState<BillFrequency>("monthly");
  const requestId = useRef<string | null>(null);
  const [uncertain, setUncertain] = useState(false);
  const [endDate, setEndDate] = useState("");

  const fieldClass =
    "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100";

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (running.current || uncertain) return;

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
        if (mode === "recurring") {
          if (
            !RECURRING_BILL_ENABLED ||
            dueDate < getMalaysiaToday() ||
            (endDate && (
              !isValidBillDate(endDate) ||
              endDate < dueDate
            ))
          ) {
            throw new Error("INVALID_RECURRING_RULE");
          }
        }

        requestId.current ??= crypto.randomUUID();

        const creationInput = {
          ...input,
          book_id: bookId,
          bill_type: billType,
        };

        if (mode === "recurring") {
          await createRecurringBillAtomic(
            creationInput,
            frequency,
            endDate || null,
            requestId.current
          );
        } else {
          await createBillWithOptions(
            creationInput,
            mode,
            requestId.current
          );
        }
      }

      onSaved();
    } catch {
      if (!bill && requestId.current) setUncertain(true);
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

      <fieldset disabled={busy || uncertain} className="space-y-4">
        {!bill && (
          <>
            <BillCreationModeSelect
              language={language}
              mode={mode}
              frequency={frequency}
              disabled={busy || uncertain}
              onModeChange={setMode}
              onFrequencyChange={setFrequency}
            />

            <BillTemplatePicker
              bookId={bookId}
              billType={billType}
              language={language}
              disabled={busy || uncertain}
              onSelect={(template) => {
                setTitle(template.title);
                setCategory(template.category);
                setAmount(Number(template.amount).toFixed(2));
                setNotes(template.notes);
                setMode("once");
              }}
            />
          </>
        )}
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

        {!bill && mode === "recurring" && (
          <label className="block space-y-1">
            <span className="text-sm font-medium text-gray-700">
              {language === "zh"
                ? "结束日期（可选）"
                : language === "ms"
                  ? "Tarikh tamat (pilihan)"
                  : "End date (optional)"}
            </span>

            <input
              type="date"
              min={dueDate}
              max="9999-12-31"
              value={endDate}
              className={fieldClass}
              onChange={(e) => setEndDate(e.target.value)}
            />

            <p className="text-xs text-gray-500">
              {language === "zh"
                ? "不填写则持续重复，直到手动暂停。"
                : language === "ms"
                  ? "Biarkan kosong untuk berulang sehingga dijeda."
                  : "Leave blank to repeat until paused."}
            </p>
          </label>
        )}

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

      {uncertain && (
        <p role="alert" className="rounded-xl bg-amber-50 p-3 text-sm text-amber-800">
          {language === "zh"
            ? "无法确认保存结果，请关闭表单并刷新账单列表，确认后再操作。"
            : language === "ms"
              ? "Status simpanan tidak pasti. Tutup borang dan muat semula senarai sebelum mencuba lagi."
              : "Save status is uncertain. Close the form and refresh the list before trying again."}
        </p>
      )}

      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={busy || uncertain}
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