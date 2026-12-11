"use client";

import { Store } from "lucide-react";
import { useLanguage } from "@/lib/language";
import { isBusinessBook } from "@/lib/account-books/business-config";

const translations = {
  zh: {
    restaurant: "餐厅账本",
    business: "商业账本",
  },
  en: {
    restaurant: "Restaurant Book",
    business: "Business Book",
  },
  ms: {
    restaurant: "Buku Restoran",
    business: "Buku Perniagaan",
  },
} as const;

export default function BusinessBookBadge({
  bookType,
}: {
  bookType: string;
}) {
  const { language } = useLanguage();

  if (!isBusinessBook(bookType)) {
    return null;
  }

  const t = translations[language];

  return (
    <span className="inline-flex max-w-full items-center gap-1.5 rounded-lg bg-[#E4EEE5] px-2.5 py-1 text-xs font-semibold text-[#174D3B]">
      <Store size={14} className="shrink-0" />
      {bookType === "restaurant"
        ? t.restaurant
        : t.business}
    </span>
  );
}