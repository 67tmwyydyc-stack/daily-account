"use client";

import { useState } from "react";

import { MONTHLY_BUDGET_FEATURES } from "@/lib/monthly-budgets/config";
import { monthlyBudgetTranslations } from "@/lib/monthly-budgets/translations";

import type {
  MonthlyBudget,
  MonthlyBudgetSnapshot,
} from "@/lib/monthly-budgets/types";

import BudgetEditor from "./budget-editor";
import BudgetRemoveConfirmation from "./budget-remove-confirmation";
import BudgetOverview from "./budget-overview";

type Language = keyof typeof monthlyBudgetTranslations;

type Mode =
  | { type: "idle" }
  | { type: "add" }
  | { type: "edit"; budget: MonthlyBudget }
  | { type: "remove"; budget: MonthlyBudget };

export default function BudgetManagement({
  snapshot,
  language,
  onChanged,
}: {
  snapshot: MonthlyBudgetSnapshot;
  language: Language;
  onChanged: () => void;
}) {
  const t = monthlyBudgetTranslations[language];
  const [mode, setMode] = useState<Mode>({ type: "idle" });

  function close() {
    setMode({ type: "idle" });
  }

  function changed() {
    close();
    onChanged();
  }

  if (!MONTHLY_BUDGET_FEATURES.editing) {
    return (
      <BudgetOverview
        snapshot={snapshot}
        language={language}
      />
    );
  }

  if (mode.type === "add" || mode.type === "edit") {
    return (
      <BudgetEditor
        key={
          mode.type === "edit"
            ? mode.budget.id
            : "new"
        }
        bookId={snapshot.bookId}
        month={snapshot.month}
        language={language}
        existing={
          mode.type === "edit"
            ? mode.budget
            : undefined
        }
        onSaved={changed}
        onCancel={close}
      />
    );
  }

  if (mode.type === "remove") {
    return (
      <BudgetRemoveConfirmation
        key={mode.budget.id}
        budget={mode.budget}
        bookId={snapshot.bookId}
        month={snapshot.month}
        language={language}
        onRemoved={changed}
        onCancel={close}
      />
    );
  }

  return (
    <div className="space-y-4">
      <button
        type="button"
        onClick={() => setMode({ type: "add" })}
        className="min-h-12 w-full rounded-xl bg-emerald-700 px-4 font-semibold text-white"
      >
        + {t.add}
      </button>

      <BudgetOverview
        snapshot={snapshot}
        language={language}
        onEdit={budget => setMode({
          type: "edit",
          budget,
        })}
        onRemove={budget => setMode({
          type: "remove",
          budget,
        })}
      />
    </div>
  );
}
