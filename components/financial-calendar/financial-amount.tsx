import { formatFinancialCents } from "@/lib/financial-calendar/money";

export default function FinancialAmount({
  cents,
  tone = "neutral",
}: {
  cents: number;
  tone?: "neutral" | "income" | "expense";
}) {
  const color =
    tone === "income"
      ? "text-emerald-600"
      : tone === "expense"
        ? "text-red-600"
        : "text-slate-900";

  return (
    <span className={`font-semibold tabular-nums ${color}`}>
      {formatFinancialCents(cents)}
    </span>
  );
}
