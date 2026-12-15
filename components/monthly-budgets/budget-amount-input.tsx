"use client";

import { monthlyBudgetTranslations } from "@/lib/monthly-budgets/translations";
import { parseBudgetAmount } from "@/lib/monthly-budgets/validation";

type Language = keyof typeof monthlyBudgetTranslations;

export default function BudgetAmountInput({
  value,
  language,
  onChange,
  disabled = false,
}: {
  value: string;
  language: Language;
  onChange: (value: string) => void;
  disabled?: boolean;
}) {
  const t = monthlyBudgetTranslations[language];

  let invalid = false;

  if (value !== "") {
    try {
      parseBudgetAmount(value);
    } catch {
      invalid = true;
    }
  }

  return (
    <label className="block space-y-2">
      <span className="text-sm font-medium">
        {t.amount}
      </span>

      <div className="flex items-center gap-2 rounded-xl border px-3">
        <span className="text-sm text-slate-500">
          RM
        </span>

        <input
          type="text"
          inputMode="decimal"
          autoComplete="off"
          maxLength={12}
          value={value}
          disabled={disabled}
          aria-invalid={invalid}
          onChange={event => {
            const next = event.target.value;

            if (/^\d{0,9}(\.\d{0,2})?$/.test(next)) {
              onChange(next);
            }
          }}
          placeholder="0.00"
          className="min-h-12 w-full min-w-0 bg-transparent text-lg outline-none"
        />
      </div>

      {invalid && (
        <span className="text-xs text-red-600">
          {t.invalidAmount}
        </span>
      )}
    </label>
  );
}
