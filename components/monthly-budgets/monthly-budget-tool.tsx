import Link from "next/link";

import { MONTHLY_BUDGET_FEATURES } from "@/lib/monthly-budgets/config";
import { monthlyBudgetTranslations } from "@/lib/monthly-budgets/translations";

type Language = keyof typeof monthlyBudgetTranslations;

export default function MonthlyBudgetTool({
  bookId,
  language,
  role,
}: {
  bookId: string;
  language: Language;
  role: string;
}) {
  if (
    !MONTHLY_BUDGET_FEATURES.enabled ||
    !["owner", "manager"].includes(role)
  ) {
    return null;
  }

  const t = monthlyBudgetTranslations[language];

  return (
    <Link
      href={`/account-books/${encodeURIComponent(bookId)}/monthly-budgets`}
      prefetch={false}
      className="block rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-900"
    >
      <h2 className="font-semibold">{t.title}</h2>
      <p className="mt-1 text-sm">{t.usage}</p>
    </Link>
  );
}
