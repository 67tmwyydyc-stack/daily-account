import type {
  FixedIncomeHistory,
} from "@/lib/fixed-expenses/income-api";

import {
  formatFinancialCents,
} from "@/lib/financial-calendar/money";

const labels = {
  zh: {
    title: "历史收入趋势",
    average: "平均月收入",
    notice: "包含没有收入记录的完整月份。",
  },
  en: {
    title: "Historical Income Trend",
    average: "Average Monthly Income",
    notice: "Includes complete months with no recorded income.",
  },
  ms: {
    title: "Trend Pendapatan Sejarah",
    average: "Purata Pendapatan Bulanan",
    notice: "Termasuk bulan lengkap tanpa rekod pendapatan.",
  },
} as const;

export default function FixedIncomeTrend({
  income,
  language,
}: {
  income: FixedIncomeHistory;
  language: "zh" | "en" | "ms";
}) {
  const t = labels[language];

  const max = Math.max(
    1,
    ...income.history.map(item => item.amountCents)
  );

  return (
    <section className="space-y-4 rounded-2xl border bg-white p-4 text-slate-900">
      <h2 className="font-semibold">{t.title}</h2>

      <div>
        <p className="text-xs text-slate-500">
          {t.average}
        </p>

        <p className="text-2xl font-bold tabular-nums">
          {formatFinancialCents(income.averageIncomeCents)}
        </p>
      </div>

      {income.history.map(item => (
        <div key={item.month} className="space-y-1">
          <div className="flex flex-wrap justify-between gap-2 text-sm">
            <span>{item.month.slice(0, 7)}</span>
            <strong>
              {formatFinancialCents(item.amountCents)}
            </strong>
          </div>

          <div className="h-2 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-emerald-600"
              style={{
                width: `${item.amountCents / max * 100}%`,
              }}
            />
          </div>
        </div>
      ))}

      <p className="text-xs text-slate-500">
        {t.notice}
      </p>
    </section>
  );
}
