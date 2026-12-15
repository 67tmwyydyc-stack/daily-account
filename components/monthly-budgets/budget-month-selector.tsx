"use client";

import { shiftFinancialMonth } from "@/lib/financial-calendar/month-utils";
import { validateBudgetMonth } from "@/lib/monthly-budgets/validation";
import { monthlyBudgetTranslations } from "@/lib/monthly-budgets/translations";

type Language = keyof typeof monthlyBudgetTranslations;

export default function BudgetMonthSelector({
  month,
  language,
  onChange,
  disabled = false,
}: {
  month: string;
  language: Language;
  onChange: (month: string) => void;
  disabled?: boolean;
}) {
  const t = monthlyBudgetTranslations[language];

  function move(offset: number) {
    const next = shiftFinancialMonth(
      month.slice(0, 7),
      offset
    ) + "-01";

    onChange(validateBudgetMonth(next));
  }

  return (
    <div className="flex items-center justify-between gap-3 rounded-xl border p-3">
      <button
        type="button"
        aria-label={`${t.month} -1`}
        disabled={disabled || month <= "1900-01-01"}
        onClick={() => move(-1)}
        className="h-11 w-11 rounded-lg border text-xl disabled:opacity-40"
      >
        &#8249;
      </button>

      <span className="font-semibold tabular-nums">
        {month.slice(0, 7)}
      </span>

      <button
        type="button"
        aria-label={`${t.month} +1`}
        disabled={disabled || month >= "9998-12-01"}
        onClick={() => move(1)}
        className="h-11 w-11 rounded-lg border text-xl disabled:opacity-40"
      >
        &#8250;
      </button>
    </div>
  );
}
