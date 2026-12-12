"use client";

import type {
  RecurringBillRule,
  BillTemplate,
} from "@/lib/scheduled-bills/recurring-config";

import {
  RECURRING_BILL_ENABLED,
} from "@/lib/scheduled-bills/recurring-config";

import {
  recurringTranslations,
} from "@/lib/scheduled-bills/recurring-translations";

type Props = {
  rule: RecurringBillRule;
  template: BillTemplate;
  language: "zh" | "en" | "ms";
  busy?: boolean;
  onToggle: () => void;
};

export default function RecurringBillCard({
  rule,
  template,
  language,
  busy,
  onToggle,
}: Props) {
  const t = recurringTranslations[language];

  const completed = Boolean(rule.completed_at);

  const completedLabel =
    language === "zh"
      ? "已结束"
      : language === "ms"
        ? "Selesai"
        : "Completed";

  return (
    <article className="space-y-4 rounded-2xl border border-gray-200 bg-white p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="break-words font-bold text-gray-900">
            {template.title}
          </h3>

          <p className="mt-1 text-xs text-gray-500">
            {t[rule.frequency]}
          </p>
        </div>

        <span className={
          "rounded-full px-3 py-1 text-xs " +
          (rule.is_active
            ? "bg-emerald-50 text-emerald-700"
            : "bg-gray-100 text-gray-600")
        }>
          {completed ? completedLabel : rule.is_active ? t.active : t.paused}
        </span>
      </div>

      <p className="text-xl font-bold tabular-nums text-[#174D3B]">
        RM {Number(template.amount).toFixed(2)}
      </p>

      <div className="grid grid-cols-2 gap-3 text-sm">
        <div>
          <p className="text-xs text-gray-500">
            {t.nextDate}
          </p>
          <p>{rule.is_active ? rule.next_due_date : "--"}</p>
        </div>

        <div>
          <p className="text-xs text-gray-500">
            {t.endDate}
          </p>
          <p>{rule.end_date ?? t.noEndDate}</p>
        </div>
      </div>

      <button
        type="button"
        disabled={completed || busy || !RECURRING_BILL_ENABLED}
        onClick={onToggle}
        className="w-full rounded-xl border border-gray-200 p-3 text-sm font-medium disabled:opacity-40"
      >
        {completed ? completedLabel : rule.is_active ? t.pause : t.resume}
      </button>
    </article>
  );
}
