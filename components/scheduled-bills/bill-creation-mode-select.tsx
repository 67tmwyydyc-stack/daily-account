"use client";

import {
  type BillCreationMode,
  type BillFrequency,
  BILL_FREQUENCIES,
  RECURRING_BILL_ENABLED,
} from "@/lib/scheduled-bills/recurring-config";

import {
  recurringTranslations,
} from "@/lib/scheduled-bills/recurring-translations";

type Props = {
  language: "zh" | "en" | "ms";
  mode: BillCreationMode;
  frequency: BillFrequency;
  disabled?: boolean;
  onModeChange: (mode: BillCreationMode) => void;
  onFrequencyChange: (frequency: BillFrequency) => void;
};

export default function BillCreationModeSelect({
  language,
  mode,
  frequency,
  disabled,
  onModeChange,
  onFrequencyChange,
}: Props) {
  const t = recurringTranslations[language];

  const options = [
    {
      value: "once",
      title: t.once,
      hint: t.onceHint,
    },
    {
      value: "template",
      title: t.template,
      hint: t.templateHint,
    },
    {
      value: "recurring",
      title: t.recurring,
      hint: t.recurringHint,
    },
  ] as const;

  return (
    <section className="space-y-3">
      <h3 className="text-sm font-semibold">
        {t.title}
      </h3>

      <div className="grid gap-2 sm:grid-cols-3">
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            disabled={
              disabled ||
              (
                option.value === "recurring" &&
                !RECURRING_BILL_ENABLED
              )
            }
            onClick={() => onModeChange(option.value)}
            className={
              "rounded-xl border p-3 text-left disabled:opacity-40 " +
              (
                mode === option.value
                  ? "border-emerald-700 bg-emerald-50"
                  : "border-gray-200 bg-white"
              )
            }
          >
            <p className="text-sm font-semibold">
              {option.title}
            </p>

            <p className="mt-1 text-xs text-gray-500">
              {option.hint}
            </p>
          </button>
        ))}
      </div>

      {mode === "recurring" && RECURRING_BILL_ENABLED && (
        <label className="block space-y-2 text-sm">
          <span>{t.frequency}</span>

          <select
            value={frequency}
            disabled={disabled}
            onChange={(e) =>
              onFrequencyChange(
                e.target.value as BillFrequency
              )
            }
            className="w-full rounded-xl border border-gray-200 bg-white p-3"
          >
            {BILL_FREQUENCIES.map((value) => (
              <option key={value} value={value}>
                {t[value]}
              </option>
            ))}
          </select>
        </label>
      )}
    </section>
  );
}
