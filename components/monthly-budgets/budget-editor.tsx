"use client";

import { useRef, useState } from "react";

import type {
  BudgetScope,
  MonthlyBudget,
} from "@/lib/monthly-budgets/types";

import { MONTHLY_BUDGET_FEATURES } from "@/lib/monthly-budgets/config";
import { monthlyBudgetTranslations } from "@/lib/monthly-budgets/translations";
import { saveMonthlyBudget } from "@/lib/monthly-budgets/mutation-api";
import { EXPENSE_CATEGORIES } from "@/lib/transactions/config";

import BudgetAmountInput from "./budget-amount-input";

type Language = keyof typeof monthlyBudgetTranslations;

export default function BudgetEditor({
  bookId,
  month,
  language,
  existing,
  onSaved,
  onCancel,
}: {
  bookId: string;
  month: string;
  language: Language;
  existing?: MonthlyBudget;
  onSaved: () => void;
  onCancel: () => void;
}) {
  const t = monthlyBudgetTranslations[language];

  const [scope, setScope] = useState<BudgetScope>(
    existing?.scope ?? "total"
  );

  const [category, setCategory] = useState(
    existing?.category ?? ""
  );

  const [amount, setAmount] = useState(
    existing
      ? (existing.amountCents / 100).toFixed(2)
      : ""
  );

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const lock = useRef(false);

  if (
    !MONTHLY_BUDGET_FEATURES.enabled ||
    !MONTHLY_BUDGET_FEATURES.editing
  ) {
    return null;
  }

  async function submit() {
    if (
      lock.current ||
      !navigator.onLine ||
      document.visibilityState !== "visible"
    ) return;

    if (
      existing &&
      (
        existing.bookId !== bookId.toLowerCase() ||
        existing.month !== month
      )
    ) {
      setError(t.failed);
      return;
    }

    lock.current = true;
    setBusy(true);
    setError("");

    try {
      await saveMonthlyBudget({
        bookId,
        month,
        scope,
        category: scope === "total" ? "" : category,
        amount,
        expectedUpdatedAt: existing?.updatedAt ?? null,
      });

      onSaved();
    } catch (err) {
      setError(
        err instanceof Error &&
        err.message === "BUDGET_CHANGED"
          ? t.conflict
          : t.failed
      );
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }

  return (
    <form
      className="space-y-4 rounded-2xl border bg-white p-4 text-slate-900"
      onSubmit={event => {
        event.preventDefault();
        void submit();
      }}
    >
      <h2 className="text-lg font-semibold">
        {existing ? t.edit : t.add}
      </h2>

      <select
        value={scope}
        aria-label={t.categoryBudget}
        disabled={busy || !!existing}
        onChange={event => {
          const value = event.target.value;

          if (value === "total" || value === "category") {
            setScope(value);
          }
        }}
        className="min-h-12 w-full rounded-xl border px-3"
      >
        <option value="total">{t.totalBudget}</option>
        <option value="category">{t.categoryBudget}</option>
      </select>

      {scope === "category" && (
        <label className="block space-y-2">
          <span className="text-sm">{t.category}</span>

          <input
            value={category}
            disabled={busy || !!existing}
            maxLength={80}
            list="monthly-budget-categories"
            onChange={event => setCategory(event.target.value)}
            className="min-h-12 w-full rounded-xl border px-3"
          />

          <datalist id="monthly-budget-categories">
            {EXPENSE_CATEGORIES.map(value => (
              <option key={value} value={value} />
            ))}
          </datalist>
        </label>
      )}

      <BudgetAmountInput
        value={amount}
        language={language}
        onChange={setAmount}
        disabled={busy}
      />

      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}

      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          disabled={busy}
          onClick={onCancel}
          className="min-h-12 rounded-xl border"
        >
          {t.cancel}
        </button>

        <button
          type="submit"
          disabled={busy}
          className="min-h-12 rounded-xl bg-emerald-700 text-white disabled:opacity-50"
        >
          {busy ? t.loading : t.save}
        </button>
      </div>
    </form>
  );
}
