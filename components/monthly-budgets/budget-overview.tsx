import type { MonthlyBudgetSnapshot, MonthlyBudget } from "@/lib/monthly-budgets/types";
import { buildBudgetOverview } from "@/lib/monthly-budgets/overview";
import { monthlyBudgetTranslations } from "@/lib/monthly-budgets/translations";
import { formatFinancialCents } from "@/lib/financial-calendar/money";

import BudgetCard from "./budget-card";

type Language = keyof typeof monthlyBudgetTranslations;

export default function BudgetOverview({
  snapshot,
  onEdit,
  onRemove,
  language,
}: {
  snapshot: MonthlyBudgetSnapshot;
  onEdit?: (budget: MonthlyBudget) => void;
  onRemove?: (budget: MonthlyBudget) => void;
  language: Language;
}) {
  const t = monthlyBudgetTranslations[language];
  const overview = buildBudgetOverview(snapshot);

  return (
    <div className="space-y-5">
      <section className="rounded-2xl bg-emerald-900 p-5 text-white">
        <p className="text-sm text-emerald-100">
          {t.actualExpense}
        </p>

        <p className="mt-2 break-all text-3xl font-bold tabular-nums">
          {formatFinancialCents(overview.totalExpenseCents)}
        </p>

        <p className="mt-2 text-xs text-emerald-100">
          {t.actualOnly}
        </p>
      </section>

      <div className="grid grid-cols-3 gap-2">
        {[
          [t.warning, overview.warningCount],
          [t.reached, overview.reachedCount],
          [t.exceeded, overview.exceededCount],
        ].map(([label, count]) => (
          <div
            key={label}
            className="min-w-0 rounded-xl border bg-white p-3 text-slate-900"
          >
            <p className="break-words text-xs text-slate-500">
              {label}
            </p>
            <p className="mt-2 text-xl font-bold">
              {count}
            </p>
          </div>
        ))}
      </div>

      {overview.totalBudget && (
        <BudgetCard
          item={overview.totalBudget}
          onEdit={onEdit ? () => onEdit(overview.totalBudget!.budget) : undefined}
          onRemove={onRemove ? () => onRemove(overview.totalBudget!.budget) : undefined}
          language={language}
        />
      )}

      {overview.categoryBudgets.length > 0 && (
        <section className="space-y-3">
          <h2 className="font-semibold">
            {t.categoryBudget}
          </h2>

          <div className="grid gap-3 md:grid-cols-2">
            {overview.categoryBudgets.map(item => (
              <BudgetCard
                key={item.budget.id}
                item={item}
                onEdit={onEdit ? () => onEdit(item.budget) : undefined}
                onRemove={onRemove ? () => onRemove(item.budget) : undefined}
                language={language}
              />
            ))}
          </div>
        </section>
      )}

      {snapshot.budgets.length === 0 && (
        <div className="rounded-xl border border-dashed p-6 text-center text-sm">
          {t.empty}
        </div>
      )}

      <p className="text-xs text-slate-500">
        {t.notice}
      </p>
    </div>
  );
}
