"use client";

import Link from "next/link";

import { useLanguage } from "@/lib/language";

import LanguageSwitcher from "@/components/language-switcher";

import FinancialPlanningClient from "./financial-planning-client";

import PlanningSessionGuard from "./planning-session-guard";

import {
  financialPlanningTranslations,
} from "@/lib/financial-calendar/translations";

export default function FinancialPlanningPageClient({
  userId,
  bookId,
  bookName,
}: {
  userId: string;
  bookId: string;
  bookName: string;
}) {
  const { language } = useLanguage();

  const t = financialPlanningTranslations[language];

  return (
    <PlanningSessionGuard userId={userId}>
      <div className="mx-auto max-w-6xl space-y-6">
        <header className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              href={`/account-books/${bookId}`}
              prefetch={false}
              className="text-sm font-semibold text-[#174D3B]"
            >
              {t.back}
            </Link>

            <LanguageSwitcher />
          </div>

          <h1 className="break-words text-2xl font-bold text-[#174D3B]">
            {bookName}
          </h1>
        </header>

        <FinancialPlanningClient
          key={`${userId}:${bookId}`}
          bookId={bookId}
          language={language}
        />
      </div>
    </PlanningSessionGuard>
  );
}
