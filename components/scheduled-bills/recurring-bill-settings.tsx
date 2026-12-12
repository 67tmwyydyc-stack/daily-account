"use client";

import type {
  BillFrequency,
} from "@/lib/scheduled-bills/recurring-config";

import {
  BILL_FREQUENCIES,
} from "@/lib/scheduled-bills/recurring-config";

import {
  recurringTranslations,
} from "@/lib/scheduled-bills/recurring-translations";

type Props = {
  language: "zh" | "en" | "ms";
  startDate: string;
  endDate: string;
  frequency: BillFrequency;
  disabled?: boolean;
  onEndDateChange: (value: string) => void;
  onFrequencyChange: (value: BillFrequency) => void;
};

export default function RecurringBillSettings({
  language,
  startDate,
  endDate,
  frequency,
  disabled,
  onEndDateChange,
  onFrequencyChange,
}: Props) {
  const t = recurringTranslations[language];

  return (
    <section className="space-y-4 rounded-xl border border-gray-200 bg-gray-50 p-4">
      <label className="block space-y-2 text-sm">
        <span>{t.frequency}</span>

        <select
          value={frequency}
          disabled={disabled}
          onChange={(e) =>
            onFrequencyChange(e.target.value as BillFrequency)
          }
          className="w-full rounded-xl border bg-white p-3"
        >
          {BILL_FREQUENCIES.map((item) => (
            <option key={item} value={item}>
              {t[item]}
            </option>
          ))}
        </select>
      </label>

      <label className="block space-y-2 text-sm">
        <span>{t.endDate}</span>

        <input
          type="date"
          min={startDate}
          max="9999-12-31"
          value={endDate}
          disabled={disabled}
          onChange={(e) => onEndDateChange(e.target.value)}
          className="w-full rounded-xl border bg-white p-3"
        />
      </label>

      {!endDate && (
        <p className="text-xs text-gray-500">
          {t.noEndDate}
        </p>
      )}
    </section>
  );
}
