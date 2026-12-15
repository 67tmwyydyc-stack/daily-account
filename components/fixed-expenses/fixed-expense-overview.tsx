import type {
  FixedExpenseSummary,
} from "@/lib/fixed-expenses/types";

import {
  compareFixedExpenseWithIncome,
} from "@/lib/fixed-expenses/comparison-engine";

import {
  fixedExpenseTranslations,
} from "@/lib/fixed-expenses/translations";

import {
  formatFinancialCents,
} from "@/lib/financial-calendar/money";

export default function FixedExpenseOverview({
  summary,
  monthlyIncomeCents,
  language,
}: {
  summary: FixedExpenseSummary;
  monthlyIncomeCents: number;
  language: "zh" | "en" | "ms";
}) {
  const t = fixedExpenseTranslations[language];

  const comparison = compareFixedExpenseWithIncome(
    summary.monthlyCents,
    monthlyIncomeCents
  );

  const percent = comparison.fixedExpensePercent;

  return (
    <section className="space-y-4">

      <div className="space-y-3 rounded-2xl bg-emerald-900 p-5 text-white">
        <p className="text-sm text-emerald-100">
          {t.monthly}
        </p>

        <p className="break-all text-3xl font-bold tabular-nums">
          {formatFinancialCents(summary.monthlyCents)}
        </p>

        <div className="border-t border-emerald-700 pt-3">
          <p className="text-xs text-emerald-100">
            {t.annual}
          </p>

          <p className="break-all text-xl font-semibold">
            {formatFinancialCents(summary.annualCents)}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">

        <div className="rounded-xl border bg-white p-4 text-slate-900">
          <p className="text-xs text-slate-500">
            {t.income}
          </p>

          <p className="mt-2 break-all font-bold">
            {formatFinancialCents(monthlyIncomeCents)}
          </p>
        </div>

        <div className="rounded-xl border bg-white p-4 text-slate-900">
          <p className="text-xs text-slate-500">
            {t.remaining}
          </p>

          <p className={`mt-2 break-all font-bold ${
            comparison.hasShortfall
              ? "text-red-700"
              : "text-emerald-700"
          }`}>
            {formatFinancialCents(
              comparison.estimatedRemainingCents
            )}
          </p>
        </div>

      </div>

      <div className="space-y-3 rounded-xl border bg-white p-4 text-slate-900">

        <div className="flex flex-wrap justify-between gap-2">
          <span className="text-sm">
            {t.percentage}
          </span>

          <strong>
            {percent === null
              ? t.unavailable
              : `${percent.toFixed(1)}%`}
          </strong>
        </div>

        {percent !== null && (
          <div className="h-3 overflow-hidden rounded-full bg-slate-100">
            <div
              className={`h-full rounded-full ${
                percent > 100
                  ? "bg-red-600"
                  : percent >= 80
                    ? "bg-amber-500"
                    : "bg-emerald-600"
              }`}
              style={{
                width: `${Math.min(100, Math.max(0, percent))}%`,
              }}
            />
          </div>
        )}

        {comparison.hasShortfall && (
          <p role="alert" className="text-sm text-red-700">
            {t.shortfall}
          </p>
        )}

        <p className="text-xs text-slate-500">
          {t.remainingNotice}
        </p>

      </div>

      <div className="grid grid-cols-2 gap-3">

        <div className="rounded-xl border bg-white p-4 text-slate-900">
          <p className="text-xs text-slate-500">
            {t.active}
          </p>

          <p className="text-xl font-bold text-emerald-700">
            {summary.activeCount}
          </p>
        </div>

        <div className="rounded-xl border bg-white p-4 text-slate-900">
          <p className="text-xs text-slate-500">
            {t.inactive}
          </p>

          <p className="text-xl font-bold">
            {summary.inactiveCount}
          </p>
        </div>

      </div>

      <div className="space-y-4 rounded-xl border bg-white p-4 text-slate-900">

        <h2 className="font-semibold">
          {t.categories}
        </h2>

        {summary.categories.map(item => (
          <div key={item.category} className="space-y-2">

            <div className="flex flex-wrap justify-between gap-2 text-sm">
              <span className="break-all">
                {item.category}
              </span>

              <strong>
                {formatFinancialCents(item.monthlyCents)}
              </strong>
            </div>

            <div className="h-2 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-emerald-600"
                style={{
                  width: `${
                    summary.annualCents > 0
                      ? item.annualCents /
                        summary.annualCents * 100
                      : 0
                  }%`,
                }}
              />
            </div>

          </div>
        ))}

        {summary.categories.length === 0 && (
          <p className="text-sm text-slate-500">
            {t.empty}
          </p>
        )}

      </div>

      <p className="text-xs text-slate-500">
        {t.notice}
      </p>

    </section>
  );
}
