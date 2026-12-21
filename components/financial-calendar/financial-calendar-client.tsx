"use client";

import {
  useEffect,
  useState,
} from "react";

import {
  getMalaysiaToday,
} from "@/lib/financial-calendar/date-utils";

import {
  shiftFinancialMonth,
} from "@/lib/financial-calendar/month-utils";

import {
  loadFinancialCalendar,
} from "@/lib/financial-calendar/calendar-service";

import {
  financialPlanningTranslations,
} from "@/lib/financial-calendar/translations";

import FinancialMonthCards from "./financial-month-cards";
import FinancialCalendarGrid from "./financial-calendar-grid";
import FinancialDayEvents from "./financial-day-events";

type CalendarData = Awaited<
  ReturnType<typeof loadFinancialCalendar>
>;

export default function FinancialCalendarClient({
  bookId,
  language,
}: {
  bookId: string;
  language: "zh" | "en" | "ms";
}) {
  const t = financialPlanningTranslations[language];

  const [month, setMonth] = useState(
    () => getMalaysiaToday().slice(0, 7)
  );

  const [selectedDate, setSelectedDate] = useState(
    () => getMalaysiaToday()
  );

  const [data, setData] = useState<CalendarData | null>(null);
  const [failed, setFailed] = useState(false);
  const [revision, setRevision] = useState(0);
  const [available, setAvailable] = useState(false);

  useEffect(() => {
    function update() {
      setAvailable(
        navigator.onLine &&
        document.visibilityState === "visible"
      );
    }

    update();

    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    document.addEventListener("visibilitychange", update);

    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
      document.removeEventListener("visibilitychange", update);
    };
  }, []);

  const scope = JSON.stringify([bookId, month, revision, available]);
  const [previousScope, setPreviousScope] = useState(scope);
  if (scope !== previousScope) {
    setPreviousScope(scope);
    setData(null);
    setFailed(false);
  }

  useEffect(() => {
    let cancelled = false;

    if (!available) return;

    loadFinancialCalendar(bookId, month)
      .then(result => {
        if (!cancelled) setData(result);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });

    return () => {
      cancelled = true;
    };
  }, [bookId, month, revision, available]);

  function moveMonth(offset: number) {
    const next = shiftFinancialMonth(month, offset);
    const current = getMalaysiaToday().slice(0, 7);

    if (
      next < shiftFinancialMonth(current, -11) ||
      next > shiftFinancialMonth(current, 10)
    ) return;

    setData(null);
    setMonth(next);
    setSelectedDate(`${next}-01`);
  }

  const visibleData =
    available &&
    data?.bookId === bookId &&
    data.month === month
      ? data
      : null;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-bold text-emerald-900">
          {t.calendar}
        </h1>

        <button
          type="button"
          onClick={() => setRevision(value => value + 1)}
          className="rounded-xl border px-3 py-2 text-sm"
        >
          {t.refresh}
        </button>
      </div>

      <div className="flex items-center justify-between rounded-2xl border bg-white p-3">
        <button
          type="button"
          aria-label={t.previous}
          onClick={() => moveMonth(-1)}
          className="rounded-lg px-4 py-2 hover:bg-slate-100"
        >
          {"<"}
        </button>

        <span className="font-semibold">{month}</span>

        <button
          type="button"
          aria-label={t.next}
          onClick={() => moveMonth(1)}
          className="rounded-lg px-4 py-2 hover:bg-slate-100"
        >
          {">"}
        </button>
      </div>

      {!available || failed ? (
        <p className="rounded-xl bg-slate-100 p-4 text-sm">
          {t.failed}
        </p>
      ) : !visibleData ? (
        <p className="p-6 text-center text-sm text-slate-500">
          {t.loading}
        </p>
      ) : (
        <>
          <FinancialMonthCards
            summary={visibleData.summary}
            language={language}
          />

          <FinancialCalendarGrid
            days={visibleData.days}
            selectedDate={selectedDate}
            language={language}
            onSelect={setSelectedDate}
          />

          <FinancialDayEvents
            date={selectedDate}
            bookId={bookId}
            events={visibleData.events}
            language={language}
          />
        </>
      )}
    </div>
  );
}
