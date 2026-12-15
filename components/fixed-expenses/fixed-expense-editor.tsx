"use client";

import { useRef, useState } from "react";

import type {
  FixedExpenseRecord,
} from "@/lib/fixed-expenses/normalize";

import type {
  FixedExpenseFrequency,
} from "@/lib/fixed-expenses/types";

import {
  FIXED_EXPENSE_FEATURES,
} from "@/lib/fixed-expenses/config";

import {
  createFixedExpense,
  updateFixedExpense,
  type FixedExpenseSource,
} from "@/lib/fixed-expenses/mutation-api";

import {
  validateFixedExpenseForm,
} from "@/lib/fixed-expenses/form-validation";

import {
  findSimilarFixedExpenses,
} from "@/lib/fixed-expenses/duplicate-engine";

import {
  fixedExpenseEditorTranslations,
} from "@/lib/fixed-expenses/editor-translations";

import {
  toFinancialCents,
} from "@/lib/financial-calendar/money";

export default function FixedExpenseEditor({
  bookId,
  items,
  existing,
  language,
  onSaved,
  onCancel,
}: {
  bookId: string;
  items: FixedExpenseRecord[];
  existing?: FixedExpenseRecord;
  language: "zh" | "en" | "ms";
  onSaved: () => void;
  onCancel: () => void;
}) {
  const t = fixedExpenseEditorTranslations[language];

  const [title, setTitle] =
    useState(existing?.title ?? "");

  const [category, setCategory] =
    useState(existing?.category ?? "");

  const [amount, setAmount] = useState(
    existing
      ? (existing.amountCents / 100).toFixed(2)
      : ""
  );

  const [frequency, setFrequency] =
    useState<FixedExpenseFrequency>(
      existing?.frequency ?? "monthly"
    );

  const [active, setActive] =
    useState(existing?.configuredActive ?? true);

  const [busy, setBusy] = useState(false);
  const [uncertain, setUncertain] = useState(false);
  const [confirmed, setConfirmed] = useState(false);

  const [error, setError] =
    useState<"invalid" | "failed" | null>(null);

  const locked = useRef(false);
  const requestId = useRef<string | null>(null);

  const linked = Boolean(existing?.recurringRuleId);

  let similar = false;

  if (!linked && active) {
    try {
      similar = findSimilarFixedExpenses(items, {
        bookId,
        title,
        category,
        amountCents: toFinancialCents(amount),
        frequency,
        excludeId: existing?.id,
      }).length > 0;
    } catch {
      similar = false;
    }
  }

  if (
    !FIXED_EXPENSE_FEATURES.enabled ||
    !FIXED_EXPENSE_FEATURES.editing ||
    (existing && existing.bookId !== bookId)
  ) return null;

  async function save() {
    if (
      locked.current ||
      uncertain ||
      (similar && !confirmed) ||
      !navigator.onLine ||
      document.visibilityState !== "visible"
    ) return;

    let source: FixedExpenseSource;

    try {
      source = existing?.recurringRuleId
        ? {
            type: "recurring",
            ruleId: existing.recurringRuleId,
          }
        : {
            type: "manual",
            ...validateFixedExpenseForm({
              title,
              category,
              amount,
              frequency,
            }),
          };
    } catch {
      setError("invalid");
      return;
    }

    locked.current = true;
    setBusy(true);
    setError(null);

    try {
      if (existing) {
        await updateFixedExpense(
          bookId,
          existing.id,
          source,
          active,
          existing.updatedAt
        );
      } else {
        requestId.current ??= crypto.randomUUID();

        await createFixedExpense(
          bookId,
          requestId.current,
          source
        );
      }

      onSaved();
    } catch {
      setError("failed");
      setUncertain(true);
    } finally {
      locked.current = false;
      setBusy(false);
    }
  }

  const inputClass =
    "min-h-12 w-full rounded-xl border px-3";

  return (
    <form
      onSubmit={event => {
        event.preventDefault();
        void save();
      }}
      className="space-y-4 rounded-2xl border bg-white p-5 text-slate-900"
    >
      <h2 className="text-xl font-bold">
        {existing ? t.edit : t.add}
      </h2>

      <fieldset
        disabled={busy || uncertain || linked}
        className="space-y-4"
      >
        <label className="block space-y-1">
          <span>{t.title}</span>
          <input
            required
            maxLength={150}
            value={title}
            onChange={e => {
              setTitle(e.target.value);
              setConfirmed(false);
            }}
            className={inputClass}
          />
        </label>

        <label className="block space-y-1">
          <span>{t.category}</span>
          <input
            required
            maxLength={80}
            value={category}
            onChange={e => {
              setCategory(e.target.value);
              setConfirmed(false);
            }}
            className={inputClass}
          />
        </label>

        <label className="block space-y-1">
          <span>{t.amount}</span>
          <input
            required
            inputMode="decimal"
            maxLength={12}
            value={amount}
            onChange={e => {
              setAmount(e.target.value);
              setConfirmed(false);
            }}
            className={inputClass}
          />
        </label>

        <label className="block space-y-1">
          <span>{t.frequency}</span>
          <select
            value={frequency}
            onChange={e => {
              setFrequency(
                e.target.value as FixedExpenseFrequency
              );
              setConfirmed(false);
            }}
            className={inputClass}
          >
            {(["weekly", "monthly", "quarterly", "yearly"] as const)
              .map(value => (
                <option key={value} value={value}>
                  {t[value]}
                </option>
              ))}
          </select>
        </label>
      </fieldset>

      {linked && (
        <p className="text-sm text-slate-500">
          {t.linked}
        </p>
      )}

      {existing && (
        <label className="flex items-center gap-3">
          <input
            type="checkbox"
            checked={active}
            disabled={busy || uncertain}
            onChange={e => {
              setActive(e.target.checked);
              setConfirmed(false);
            }}
          />
          {t.active}
        </label>
      )}

      {similar && (
        <div className="space-y-3 rounded-xl border border-amber-300 p-3">
          <p className="text-sm text-amber-800">
            {t.duplicate}
          </p>

          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={confirmed}
              disabled={busy || uncertain}
              onChange={e => setConfirmed(e.target.checked)}
            />
            {t.confirmDuplicate}
          </label>
        </div>
      )}

      {error && (
        <p role="alert" className="text-sm text-red-700">
          {t[error]}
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
          disabled={
            busy ||
            uncertain ||
            (similar && !confirmed)
          }
          className="min-h-12 rounded-xl bg-emerald-700 text-white disabled:opacity-50"
        >
          {busy ? t.saving : t.save}
        </button>
      </div>
    </form>
  );
}
