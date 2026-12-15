"use client";

import { useState } from "react";

import type {
  FixedExpenseRecord,
} from "@/lib/fixed-expenses/normalize";

import {
  FIXED_EXPENSE_FEATURES,
} from "@/lib/fixed-expenses/config";

import {
  fixedExpenseEditorTranslations,
} from "@/lib/fixed-expenses/editor-translations";

import {
  formatFinancialCents,
} from "@/lib/financial-calendar/money";

import FixedExpenseEditor from "./fixed-expense-editor";
import FixedExpenseList from "./fixed-expense-list";

type Mode =
  | { type: "idle" }
  | { type: "add" }
  | { type: "edit"; item: FixedExpenseRecord };

export default function FixedExpenseManagement({
  bookId,
  items,
  language,
  onChanged,
}: {
  bookId: string;
  items: FixedExpenseRecord[];
  language: "zh" | "en" | "ms";
  onChanged: () => void;
}) {
  const t = fixedExpenseEditorTranslations[language];

  const [mode, setMode] =
    useState<Mode>({ type: "idle" });

  if (!FIXED_EXPENSE_FEATURES.enabled) {
    return null;
  }

  if (!FIXED_EXPENSE_FEATURES.editing) {
    return (
      <FixedExpenseList
        items={items}
        language={language}
      />
    );
  }

  function close() {
    setMode({ type: "idle" });
    onChanged();
  }

  if (mode.type !== "idle") {
    return (
      <FixedExpenseEditor
        key={mode.type === "edit" ? mode.item.id : "new"}
        bookId={bookId}
        items={items}
        language={language}
        existing={
          mode.type === "edit"
            ? mode.item
            : undefined
        }
        onSaved={close}
        onCancel={close}
      />
    );
  }

  return (
    <section className="space-y-3">
      <button
        type="button"
        onClick={() => setMode({ type: "add" })}
        className="min-h-12 w-full rounded-xl bg-emerald-700 font-semibold text-white"
      >
        + {t.add}
      </button>

      <h2 className="font-semibold">{t.manage}</h2>

      {items.map(item => (
        <button
          key={item.id}
          type="button"
          onClick={() => setMode({
            type: "edit",
            item,
          })}
          className="w-full space-y-2 rounded-xl border bg-white p-4 text-left text-slate-900"
        >
          <span className="block break-all font-semibold">
            {item.title}
          </span>

          <span className="block text-sm text-slate-500">
            {item.category}
          </span>

          <span className="block font-bold">
            {formatFinancialCents(item.amountCents)}
          </span>

          <span className="block text-sm">
            {t[item.frequency]}
          </span>

          <span className="block text-xs">
            {t.active}: {item.configuredActive ? "✓" : "—"}
          </span>

          {item.recurringRuleId && (
            <span className="block text-xs text-slate-500">
              {t.linked}
            </span>
          )}
        </button>
      ))}
    </section>
  );
}
