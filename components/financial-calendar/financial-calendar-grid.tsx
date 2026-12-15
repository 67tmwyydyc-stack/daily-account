"use client";

import type {
  FinancialCalendarDay,
} from "@/lib/financial-calendar/types";

import {
  formatFinancialCents,
} from "@/lib/financial-calendar/money";

const weekdays = {
  zh: ["一", "二", "三", "四", "五", "六", "日"],
  en: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
  ms: ["Isn", "Sel", "Rab", "Kha", "Jum", "Sab", "Ahd"],
};

export default function FinancialCalendarGrid({
  days,
  selectedDate,
  language,
  onSelect,
}: {
  days: FinancialCalendarDay[];
  selectedDate: string;
  language: "zh" | "en" | "ms";
  onSelect: (date: string) => void;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-2 sm:p-4">
      <div className="grid grid-cols-7 gap-1">
        {weekdays[language].map(day => (
          <div
            key={day}
            className="py-3 text-center text-xs font-medium text-slate-500"
          >
            {day}
          </div>
        ))}

        {days.map(day => {
          const selected = day.date === selectedDate;

          return (
            <button
              key={day.date}
              type="button"
              onClick={() => onSelect(day.date)}
              aria-pressed={selected}
              aria-label={day.date}
              className={[
                "flex min-h-16 min-w-0 flex-col items-center gap-1 rounded-xl border p-1 sm:min-h-24",
                selected
                  ? "border-emerald-600 bg-emerald-50"
                  : "border-transparent hover:bg-slate-50",
                day.isCurrentMonth
                  ? "text-slate-900"
                  : "text-slate-400",
              ].join(" ")}
            >
              <span className={
                day.isToday
                  ? "rounded-full bg-emerald-700 px-2 py-1 text-xs text-white"
                  : "py-1 text-sm font-medium"
              }>
                {day.day}
              </span>

              <div className="flex gap-1">
                {day.incomeCents > 0 && (
                  <span className="h-2 w-2 rounded-full bg-emerald-500" />
                )}
                {day.expenseCents > 0 && (
                  <span className="h-2 w-2 rounded-full bg-red-500" />
                )}
              </div>

              {day.incomeCents > 0 && (
                <span className="hidden max-w-full truncate text-[10px] text-emerald-700 lg:block">
                  +{formatFinancialCents(day.incomeCents)}
                </span>
              )}

              {day.expenseCents > 0 && (
                <span className="hidden max-w-full truncate text-[10px] text-red-600 lg:block">
                  -{formatFinancialCents(day.expenseCents)}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
