import Link from "next/link";

import FinancialAmount from "./financial-amount";

import type {
  FinancialCalendarEvent,
} from "@/lib/financial-calendar/types";

import {
  getOutstandingCents,
} from "@/lib/financial-calendar/outstanding";

import {
  financialPlanningTranslations,
} from "@/lib/financial-calendar/translations";

export default function FinancialDayEvents({
  date,
  bookId,
  events,
  language,
}: {
  date: string;
  bookId: string;
  events: FinancialCalendarEvent[];
  language: "zh" | "en" | "ms";
}) {
  const t = financialPlanningTranslations[language];

  const rows = events.filter(
    event =>
      event.bookId === bookId &&
      event.dueDate === date &&
      getOutstandingCents(event) > 0
  );

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4">
      <h2 className="mb-4 font-semibold text-slate-900">
        {date}
      </h2>

      {rows.length === 0 && (
        <p className="py-6 text-center text-sm text-slate-500">
          {t.empty}
        </p>
      )}

      <div className="divide-y divide-slate-100">
        {rows.map(event => (
          <Link
            key={event.id}
            href={`/account-books/${encodeURIComponent(bookId)}/scheduled-bills?type=${event.type}&bill=${encodeURIComponent(event.id)}`}
            className="flex items-center justify-between gap-3 py-4 hover:bg-slate-50"
          >
            <div className="min-w-0">
              <p className="break-words font-medium text-slate-900">
                {event.title}
              </p>
              <p className="text-xs text-slate-500">
                {event.category}
              </p>
            </div>

            <FinancialAmount
              cents={getOutstandingCents(event)}
              tone={event.type}
            />
          </Link>
        ))}
      </div>
    </section>
  );
}
