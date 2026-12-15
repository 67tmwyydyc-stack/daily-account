import type { BudgetUsage } from "@/lib/monthly-budgets/types";

export default function BudgetProgress({
  usage,
}: {
  usage: BudgetUsage;
}) {
  const colors = {
    normal: "bg-emerald-600",
    warning: "bg-amber-500",
    reached: "bg-orange-600",
    exceeded: "bg-red-600",
  };

  const width = Math.min(
    100,
    Math.max(0, usage.usagePercent)
  );

  return (
    <div className="space-y-2">
      <div className="flex justify-end text-sm font-semibold tabular-nums">
        {usage.usagePercent.toFixed(1)}%
      </div>

      <div
        role="progressbar"
        aria-label="Budget usage"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={width}
        className="h-2.5 overflow-hidden rounded-full bg-slate-200"
      >
        <div
          className={`h-full rounded-full ${colors[usage.health]}`}
          style={{ width: `${width}%` }}
        />
      </div>
    </div>
  );
}
