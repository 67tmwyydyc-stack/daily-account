"use client";

import {
  FIXED_EXPENSE_PERIODS,
  type FixedExpensePeriod,
} from "@/lib/fixed-expenses/config";

export default function FixedExpensePeriodSelector({
  period,
  language,
  disabled = false,
  onChange,
}: {
  period: FixedExpensePeriod;
  language: "zh" | "en" | "ms";
  disabled?: boolean;
  onChange: (value: FixedExpensePeriod) => void;
}) {
  const suffix = {
    zh: "个月",
    en: " months",
    ms: " bulan",
  }[language];

  return (
    <div className="grid grid-cols-3 gap-2">
      {FIXED_EXPENSE_PERIODS.map(value => (
        <button
          key={value}
          type="button"
          disabled={disabled}
          aria-pressed={period === value}
          onClick={() => onChange(value)}
          className={`min-h-12 rounded-xl border text-sm font-semibold disabled:opacity-50 ${
            period === value
              ? "border-emerald-700 bg-emerald-700 text-white"
              : "bg-white text-slate-700"
          }`}
        >
          {value}{suffix}
        </button>
      ))}
    </div>
  );
}
