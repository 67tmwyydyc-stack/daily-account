"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { useLanguage } from "@/lib/language";

import ScheduledBillsClient from "./scheduled-bills-client";
import LanguageSwitcher from "@/components/language-switcher";
import type { BillType } from "@/lib/scheduled-bills/config";

type Props = {
  bookId: string;
  bookName: string;
  initialType: BillType;
  initialBillId: string | null;
};

const translations = {
  zh: {
    back: "返回账本",
    description: "管理未来付款、收款及即将到期的账单。",
  },
  en: {
    back: "Back to Account Book",
    description: "Manage future payments, receipts and upcoming bills.",
  },
  ms: {
    back: "Kembali ke Buku Akaun",
    description: "Urus bayaran, terimaan dan bil akan datang.",
  },
} as const;

export default function ScheduledBillsPageClient({
  bookId,
  bookName,
  initialType,
  initialBillId,
}: Props) {
  const { language } = useLanguage();
  const t = translations[language];

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <Link
        href={`/account-books/${bookId}`}
        prefetch={false}
        className="inline-flex items-center gap-2 text-sm font-medium text-[#174D3B]"
      >
        <ArrowLeft size={18} />
        {t.back}
      </Link>

      <div className="flex justify-end">
        <LanguageSwitcher />
      </div>

      <header>
        <h1 className="break-words text-2xl font-bold text-gray-900">
          {bookName}
        </h1>

        <p className="mt-2 text-sm text-gray-500">
          {t.description}
        </p>
      </header>

      <ScheduledBillsClient
        bookId={bookId}
        language={language}
        initialType={initialType}
        initialBillId={initialBillId}
      />
    </div>
  );
}