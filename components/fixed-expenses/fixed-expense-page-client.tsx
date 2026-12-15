"use client";

import Link from "next/link";

import { useLanguage } from "@/lib/language";
import LanguageSwitcher from "@/components/language-switcher";

import PlanningSessionGuard from "@/components/financial-calendar/planning-session-guard";

import FixedExpenseClient from "./fixed-expense-client";

const labels = {
  zh: {
    back: "返回账本",
    title: "固定开销分析",
  },
  en: {
    back: "Back to Account Book",
    title: "Fixed Expense Analysis",
  },
  ms: {
    back: "Kembali ke Buku Akaun",
    title: "Analisis Perbelanjaan Tetap",
  },
} as const;

export default function FixedExpensePageClient({
  userId,
  bookId,
  bookName,
}: {
  userId: string;
  bookId: string;
  bookName: string;
}) {
  const { language } = useLanguage();
  const t = labels[language];

  return (
    <PlanningSessionGuard
      key={`${userId}:${bookId}`}
      userId={userId}
    >
      <div className="mx-auto max-w-6xl space-y-6">
        <header className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              href={`/account-books/${encodeURIComponent(bookId)}`}
              prefetch={false}
              className="text-sm font-semibold text-[#174D3B]"
            >
              {t.back}
            </Link>

            <LanguageSwitcher />
          </div>

          <p className="break-words text-sm text-slate-600">
            {bookName}
          </p>

          <h1 className="text-2xl font-bold text-[#174D3B]">
            {t.title}
          </h1>
        </header>

        <FixedExpenseClient
          key={`${userId}:${bookId}`}
          bookId={bookId}
          language={language}
        />
      </div>
    </PlanningSessionGuard>
  );
}
