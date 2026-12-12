"use client";

import Link from "next/link";

import {
  CalendarMinus,
  CalendarPlus,
  ChevronRight,
} from "lucide-react";

import { useLanguage } from "@/lib/language";

import {
  scheduledBillTranslations,
} from "@/lib/scheduled-bills/translations";

const translations = {
  zh: {
    title: "财务工具",
    paymentHint: "管理即将支付的账单",
    receiptHint: "管理预计收到的款项",
  },
  en: {
    title: "Financial Tools",
    paymentHint: "Manage upcoming payments",
    receiptHint: "Manage expected receipts",
  },
  ms: {
    title: "Alat Kewangan",
    paymentHint: "Urus bayaran akan datang",
    receiptHint: "Urus terimaan akan datang",
  },
} as const;

export default function BillTools({
  bookId,
}: {
  bookId: string;
}) {
  const { language } = useLanguage();

  const t = scheduledBillTranslations[language];
  const x = translations[language];

  const base = `/account-books/${bookId}/scheduled-bills`;

  const tools = [
    {
      title: t.futurePayments,
      description: x.paymentHint,
      href: `${base}?type=expense`,
      icon: CalendarMinus,
      color: "bg-red-50 text-red-600",
    },
    {
      title: t.futureReceipts,
      description: x.receiptHint,
      href: `${base}?type=income`,
      icon: CalendarPlus,
      color: "bg-emerald-50 text-emerald-700",
    },
  ];

  return (
    <section className="space-y-3">
      <h2 className="font-semibold text-gray-900">
        {x.title}
      </h2>

      <div className="grid grid-cols-2 gap-3">
        {tools.map((tool) => {
          const Icon = tool.icon;

          return (
            <Link
              key={tool.href}
              href={tool.href}
              prefetch={false}
              className="min-w-0 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm transition hover:border-emerald-600"
            >
              <div className="flex items-center justify-between">
                <div className={"rounded-xl p-3 " + tool.color}>
                  <Icon size={22} />
                </div>

                <ChevronRight
                  size={16}
                  className="text-gray-400"
                />
              </div>

              <h3 className="mt-3 text-sm font-semibold text-gray-900">
                {tool.title}
              </h3>

              <p className="mt-1 text-xs text-gray-500">
                {tool.description}
              </p>
            </Link>
          );
        })}
      </div>
    </section>
  );
}