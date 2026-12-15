"use client";

import { useRef, useState } from "react";

import type { MonthlyBudget } from "@/lib/monthly-budgets/types";
import { removeMonthlyBudget } from "@/lib/monthly-budgets/mutation-api";
import { MONTHLY_BUDGET_FEATURES } from "@/lib/monthly-budgets/config";
import { monthlyBudgetTranslations } from "@/lib/monthly-budgets/translations";
import { formatFinancialCents } from "@/lib/financial-calendar/money";

const labels = {
  zh: {
    title: "确认移除预算",
    notice: "此操作不会删除任何实际账目。",
    confirm: "确认移除",
  },
  en: {
    title: "Remove Budget",
    notice: "Actual accounting records will not be deleted.",
    confirm: "Confirm Removal",
  },
  ms: {
    title: "Buang Bajet",
    notice: "Rekod perakaunan sebenar tidak akan dipadam.",
    confirm: "Sahkan Pembuangan",
  },
} as const;

export default function BudgetRemoveConfirmation({
  budget,
  bookId,
  month,
  language,
  onRemoved,
  onCancel,
}: {
  budget: MonthlyBudget;
  bookId: string;
  month: string;
  language: "zh" | "en" | "ms";
  onRemoved: () => void;
  onCancel: () => void;
}) {
  const t = monthlyBudgetTranslations[language];
  const d = labels[language];

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const lock = useRef(false);

  if (
    !MONTHLY_BUDGET_FEATURES.enabled ||
    !MONTHLY_BUDGET_FEATURES.editing ||
    budget.bookId !== bookId ||
    budget.month !== month
  ) {
    return null;
  }

  async function confirm() {
    if (
      lock.current ||
      !navigator.onLine ||
      document.visibilityState !== "visible"
    ) return;

    lock.current = true;
    setBusy(true);
    setError("");

    try {
      await removeMonthlyBudget(
        bookId,
        budget.id,
        budget.updatedAt
      );

      onRemoved();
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
    <section className="space-y-4 rounded-2xl border border-red-200 bg-white p-5 text-slate-900">
      <h2 className="text-lg font-bold">{d.title}</h2>

      <p className="break-all font-semibold">
        {budget.scope === "total"
          ? t.totalBudget
          : budget.category}
      </p>

      <p className="text-xl font-bold">
        {formatFinancialCents(budget.amountCents)}
      </p>

      <p className="text-sm">{d.notice}</p>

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
          type="button"
          disabled={busy}
          onClick={() => void confirm()}
          className="min-h-12 rounded-xl bg-red-700 text-white disabled:opacity-50"
        >
          {busy ? t.loading : d.confirm}
        </button>
      </div>
    </section>
  );
}
