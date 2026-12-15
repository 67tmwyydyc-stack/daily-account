import type {
  ForecastDay,
} from "@/lib/cash-flow-forecast/types";

export default function CashFlowChart({
  days,
  openingBalanceCents,
}: {
  days: ForecastDay[];
  openingBalanceCents: number;
}) {
  if (days.length === 0) return null;

  const values = [
    openingBalanceCents,
    ...days.map(day => day.closingBalanceCents),
  ];

  const min = Math.min(0, ...values);
  const max = Math.max(0, ...values);
  const range = Math.max(max - min, 1);

  const width = 600;
  const height = 200;
  const padding = 20;

  const x = (index: number) =>
    padding +
    index * (width - padding * 2) /
    Math.max(values.length - 1, 1);

  const y = (value: number) =>
    height - padding -
    (value - min) / range *
    (height - padding * 2);

  const points = values
    .map((value, index) => `${x(index)},${y(value)}`)
    .join(" ");

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-3">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-auto w-full"
        role="img"
        aria-label="Cash flow forecast"
      >
        {[0, 1, 2, 3, 4].map(index => {
          const lineY = padding +
            index * (height - padding * 2) / 4;

          return (
            <line
              key={index}
              x1={padding}
              x2={width - padding}
              y1={lineY}
              y2={lineY}
              stroke="#e2e8f0"
              strokeDasharray="4 4"
            />
          );
        })}

        <line
          x1={padding}
          x2={width - padding}
          y1={y(0)}
          y2={y(0)}
          stroke="#ef4444"
          strokeDasharray="6 4"
        />

        <polyline
          points={points}
          fill="none"
          stroke="#059669"
          strokeWidth="3"
          strokeLinejoin="round"
          strokeLinecap="round"
        />

        {values.map((value, index) =>
          value < 0 ? (
            <circle
              key={index}
              cx={x(index)}
              cy={y(value)}
              r="3"
              fill="#dc2626"
            />
          ) : null
        )}
      </svg>

      <div className="flex justify-between text-xs text-slate-500">
        <span>{days[0].date}</span>
        <span>{days[days.length - 1].date}</span>
      </div>
    </div>
  );
}
