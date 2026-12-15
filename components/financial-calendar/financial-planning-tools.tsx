"use client";

import Link from "next/link";

import {
  CalendarDays,
  TrendingUp,
} from "lucide-react";

import { useLanguage } from "@/lib/language";

import {
  FINANCIAL_PLANNING_FEATURES,
} from "@/lib/cash-flow-forecast/config";

import {
  financialPlanningTranslations,
} from "@/lib/financial-calendar/translations";

const descriptions = {
  zh: {
    calendar: "查看未来应收、应付及到期账单",
    forecast: "预测未来7、30及90天的资金状况",
  },
  en: {
    calendar: "View upcoming receipts and payments",
    forecast: "Forecast cash flow for 7, 30 and 90 days",
  },
  ms: {
    calendar: "Lihat terimaan dan bayaran akan datang",
    forecast: "Ramalan aliran tunai 7, 30 dan 90 hari",
  },
} as const;

export default function FinancialPlanningTools({
  bookId,
}: {
  bookId: string;
}) {
  const { language } = useLanguage();

  const t = financialPlanningTranslations[language];
  const d = descriptions[language];

  const tools = [
    {
      enabled: FINANCIAL_PLANNING_FEATURES.calendar,
      key: "calendar",
      title: t.calendar,
      description: d.calendar,
      icon: CalendarDays,
    },
    {
      enabled: FINANCIAL_PLANNING_FEATURES.cashFlowForecast,
      key: "forecast",
      title: t.forecast,
      description: d.forecast,
      icon: TrendingUp,
    },
  ].filter(tool => tool.enabled);

  if (tools.length === 0) return null;

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {tools.map(tool => {
        const Icon = tool.icon;

        return (
          <Link
            key={tool.key}
            href={`/account-books/${bookId}/financial-planning?tab=${tool.key}`}
            prefetch={false}
            className="flex items-center gap-4 rounded-2xl border border-[#DDE5DB] bg-white p-4 transition hover:bg-emerald-50"
          >
            <div className="rounded-xl bg-emerald-100 p-3 text-emerald-800">
              <Icon size={24} />
            </div>

            <div className="min-w-0">
              <p className="font-semibold text-[#174D3B]">
                {tool.title}
              </p>

              <p className="mt-1 text-xs text-slate-500">
                {tool.description}
              </p>
            </div>
          </Link>
        );
      })}
    </div>
  );
}
