"use client";

import type {
  FixedExpenseRecurringSource,
} from "@/lib/fixed-expenses/recurring-source-types";

import {
  formatFinancialCents,
} from "@/lib/financial-calendar/money";

import {
  fixedExpenseEditorTranslations,
} from "@/lib/fixed-expenses/editor-translations";

const labels = {
  zh: {
    title: "关联现有循环账单",
    empty: "没有可以关联的循环账单。",
    next: "下次到期",
    select: "选择",
    cancel: "取消",
  },
  en: {
    title: "Link Existing Recurring Bill",
    empty: "No recurring bills available.",
    next: "Next Due",
    select: "Select",
    cancel: "Cancel",
  },
  ms: {
    title: "Pautkan Bil Berulang",
    empty: "Tiada bil berulang tersedia.",
    next: "Tarikh Seterusnya",
    select: "Pilih",
    cancel: "Batal",
  },
} as const;

export default function FixedExpenseRecurringPicker({
  bookId,
  items,
  language,
  disabled = false,
  onSelect,
  onCancel,
}: {
  bookId: string;
  items: FixedExpenseRecurringSource[];
  language: "zh" | "en" | "ms";
  disabled?: boolean;
  onSelect: (item: FixedExpenseRecurringSource) => void;
  onCancel: () => void;
}) {
  const t = labels[language];
  const editor = fixedExpenseEditorTranslations[language];

  const visible = items.filter(
    item => item.bookId === bookId
  );

  return (
    <section className="space-y-4 rounded-2xl border bg-white p-4 text-slate-900">

      <h2 className="text-lg font-bold">
        {t.title}
      </h2>

      {visible.length === 0 && (
        <p className="text-sm text-slate-500">
          {t.empty}
        </p>
      )}

      <div className="max-h-[55dvh] space-y-3 overflow-y-auto">
        {visible.map(item => (
          <button
            key={item.ruleId}
            type="button"
            disabled={disabled}
            onClick={() => onSelect(item)}
            className="w-full space-y-2 rounded-xl border p-4 text-left disabled:opacity-50"
          >
            <span className="block break-words font-semibold">
              {item.title}
            </span>

            <span className="block text-sm text-slate-500">
              {item.category}
            </span>

            <span className="block font-bold text-emerald-700">
              {formatFinancialCents(item.amountCents)}
            </span>

            <span className="block text-sm">
              {editor[item.frequency]}
            </span>

            <span className="block text-xs text-slate-500">
              {t.next}: {item.nextDueDate}
            </span>

            <span className="block text-sm font-semibold text-emerald-700">
              {t.select}
            </span>
          </button>
        ))}
      </div>

      <button
        type="button"
        disabled={disabled}
        onClick={onCancel}
        className="min-h-12 w-full rounded-xl border"
      >
        {t.cancel}
      </button>
    </section>
  );
}
