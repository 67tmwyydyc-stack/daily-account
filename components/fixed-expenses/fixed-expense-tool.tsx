"use client";

import Link from "next/link";

import { useLanguage } from "@/lib/language";

import {
  FIXED_EXPENSE_FEATURES,
} from "@/lib/fixed-expenses/config";

const labels = {
  zh: {
    title: "固定开销分析",
    description: "每月固定成本、收入占比及长期支出",
  },
  en: {
    title: "Fixed Expense Analysis",
    description: "Monthly fixed costs, income ratio and annual expenses",
  },
  ms: {
    title: "Analisis Perbelanjaan Tetap",
    description: "Kos tetap bulanan, nisbah pendapatan dan perbelanjaan tahunan",
  },
} as const;

export default function FixedExpenseTool({
  bookId,
  role,
}: {
  bookId: string;
  role: string;
}) {
  const { language } = useLanguage();

  if (
    !FIXED_EXPENSE_FEATURES.enabled ||
    !["owner", "manager"].includes(role)
  ) return null;

  const t = labels[language];

  return (
    <Link
      href={`/account-books/${encodeURIComponent(bookId)}/fixed-expenses`}
      prefetch={false}
      className="block rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-900"
    >
      <h2 className="font-semibold">{t.title}</h2>
      <p className="mt-1 text-sm">{t.description}</p>
    </Link>
  );
}
