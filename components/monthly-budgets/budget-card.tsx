import type { BudgetOverviewItem } from "@/lib/monthly-budgets/overview";
import { monthlyBudgetTranslations } from "@/lib/monthly-budgets/translations";
import { formatFinancialCents } from "@/lib/financial-calendar/money";

import BudgetProgress from "./budget-progress";
import BudgetStatus from "./budget-status";

type Language = keyof typeof monthlyBudgetTranslations;

export default function BudgetCard({
  item,
  language,
  categoryLabel,
  onEdit,
  onRemove,
}: {
  item: BudgetOverviewItem;
  language: Language;
  categoryLabel?: string;
  onEdit?: () => void;
  onRemove?: () => void;
}) {
  const t = monthlyBudgetTranslations[language];
  const { budget, usage } = item;

  return (
    <section className="min-w-0 space-y-4 rounded-2xl border border-slate-200 bg-white p-4 text-slate-900 shadow-sm sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="break-all font-semibold">
          {budget.scope === "total"
            ? t.totalBudget
            : categoryLabel ?? budget.category}
        </h3>

        <BudgetStatus
          health={usage.health}
          language={language}
        />
      </div>

      <div>
        <p className="text-xs text-slate-500">
          {t.actualExpense}
        </p>

        <p className="mt-1 break-all text-2xl font-bold tabular-nums">
          {formatFinancialCents(usage.spentCents)}
        </p>

        <p className="mt-1 break-all text-sm text-slate-500">
          {t.amount}: {formatFinancialCents(usage.budgetCents)}
        </p>
      </div>

      <BudgetProgress usage={usage} />

      <div className="border-t border-slate-100 pt-3">
        <p className="text-xs text-slate-500">
          {usage.exceededCents > 0
            ? t.exceededAmount
            : t.remaining}
        </p>

        <p
          className={`break-all text-lg font-semibold tabular-nums ${
            usage.exceededCents > 0
              ? "text-red-600"
              : "text-emerald-700"
          }`}
        >
          {formatFinancialCents(
            usage.exceededCents > 0
              ? usage.exceededCents
              : usage.remainingCents
          )}
        </p>
      </div>
      {(onEdit || onRemove) && (
        <div className="flex gap-2 border-t pt-3">
          {onEdit && (
            <button
              type="button"
              onClick={onEdit}
              className="min-h-11 flex-1 rounded-lg border text-sm"
            >
              {t.edit}
            </button>
          )}

          {onRemove && (
            <button
              type="button"
              onClick={onRemove}
              className="min-h-11 flex-1 rounded-lg border border-red-200 text-sm text-red-700"
            >
              {{
                zh: "移除",
                en: "Remove",
                ms: "Buang",
              }[language]}
            </button>
          )}
        </div>
      )}
    </section>
  );
}
