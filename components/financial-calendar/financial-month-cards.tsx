import FinancialAmount from "./financial-amount";

import type {
  FinancialMonthSummary,
} from "@/lib/financial-calendar/types";

import {
  financialPlanningTranslations,
} from "@/lib/financial-calendar/translations";

export default function FinancialMonthCards({
  summary,
  language,
}: {
  summary: FinancialMonthSummary;
  language: "zh" | "en" | "ms";
}) {
  const t = financialPlanningTranslations[language];

  const cards = [
    {
      label: t.income,
      amount: summary.incomeCents,
      tone: "income",
    },
    {
      label: t.expense,
      amount: summary.expenseCents,
      tone: "expense",
    },
    {
      label: t.overdueIncome,
      amount: summary.overdueIncomeCents,
      tone: "income",
    },
    {
      label: t.overdueExpense,
      amount: summary.overdueExpenseCents,
      tone: "expense",
    },
  ] as const;

  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {cards.map(card => (
        <div
          key={card.label}
          className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4"
        >
          <p className="text-xs text-slate-500">
            {card.label}
          </p>
          <div className="mt-2 break-words text-lg">
            <FinancialAmount
              cents={card.amount}
              tone={card.tone}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
