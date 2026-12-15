import type { BudgetHealth } from "@/lib/monthly-budgets/types";
import { monthlyBudgetTranslations } from "@/lib/monthly-budgets/translations";

type Language = keyof typeof monthlyBudgetTranslations;

export default function BudgetStatus({
  health,
  language,
}: {
  health: BudgetHealth;
  language: Language;
}) {
  const colors = {
    normal: "bg-emerald-50 text-emerald-800",
    warning: "bg-amber-50 text-amber-800",
    reached: "bg-orange-50 text-orange-800",
    exceeded: "bg-red-50 text-red-800",
  };

  return (
    <span
      className={`inline-flex rounded-lg px-2.5 py-1 text-xs font-medium ${colors[health]}`}
    >
      {monthlyBudgetTranslations[language][health]}
    </span>
  );
}
