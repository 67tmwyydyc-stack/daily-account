"use client";

import { useLanguage } from "@/lib/language";

const translations = {
  zh: {
    previous: "\u4e0a\u4e00\u9875",
    next: "\u4e0b\u4e00\u9875",
    page: "\u9875",
  },
  en: {
    previous: "Previous",
    next: "Next",
    page: "Page",
  },
  ms: {
    previous: "Sebelumnya",
    next: "Seterusnya",
    page: "Halaman",
  },
} as const;

type Props = {
  page: number;
  hasNext: boolean;
  loading: boolean;
  onPrevious: () => void;
  onNext: () => void;
};

export default function ClaimPagination({
  page,
  hasNext,
  loading,
  onPrevious,
  onNext,
}: Props) {
  const { language } = useLanguage();
  const t = translations[language];

  return (
    <nav className="flex flex-wrap items-center justify-between gap-3">
      <button
        type="button"
        disabled={loading || page === 0}
        onClick={onPrevious}
        className="min-h-11 rounded-lg border bg-white px-4 text-sm disabled:opacity-40"
      >
        {t.previous}
      </button>

      <span className="text-sm">
        {t.page} {page + 1}
      </span>

      <button
        type="button"
        disabled={loading || !hasNext || page >= 100}
        onClick={onNext}
        className="min-h-11 rounded-lg border bg-white px-4 text-sm disabled:opacity-40"
      >
        {t.next}
      </button>
    </nav>
  );
}
