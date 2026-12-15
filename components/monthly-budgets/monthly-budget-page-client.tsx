"use client";

import Link from "next/link";

import { useLanguage } from "@/lib/language";
import LanguageSwitcher from "@/components/language-switcher";

import MonthlyBudgetClient from "./monthly-budget-client";
import BudgetSessionGuard from "./budget-session-guard";

const labels = {
  zh: "返回账本",
  en: "Back to Account Book",
  ms: "Kembali ke Buku Akaun",
} as const;

export default function MonthlyBudgetPageClient({
  userId,
  bookId,
  bookName,
}: {
  userId: string;
  bookId: string;
  bookName: string;
}) {
  const { language } = useLanguage();

  return (
    <BudgetSessionGuard userId={userId}>
      <div className="mx-auto max-w-6xl space-y-6">
        <header className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              href={`/account-books/${encodeURIComponent(bookId)}`}
              prefetch={false}
              className="text-sm font-semibold text-[#174D3B]"
            >
              {labels[language]}
            </Link>

            <LanguageSwitcher />
          </div>

          <h1 className="break-words text-2xl font-bold text-[#174D3B]">
            {bookName}
          </h1>
        </header>

        <MonthlyBudgetClient
          key={`${userId}:${bookId}`}
          bookId={bookId}
          language={language}
        />
      </div>
    </BudgetSessionGuard>
  );
}
