"use client";

import {
  useEffect,
  useRef,
  useState,
} from "react";

import {
  loadCashFlowForecast,
} from "@/lib/cash-flow-forecast/forecast-service";

import {
  parseOpeningBalance,
} from "@/lib/cash-flow-forecast/opening-balance";

import {
  FORECAST_PERIODS,
  type ForecastPeriod,
} from "@/lib/cash-flow-forecast/config";

import type {
  ForecastScenario,
} from "@/lib/cash-flow-forecast/types";

import {
  financialPlanningTranslations,
} from "@/lib/financial-calendar/translations";

import FinancialAmount from "@/components/financial-calendar/financial-amount";
import CashFlowChart from "./cash-flow-chart";
import CashFlowWarning from "./cash-flow-warning";

type ForecastResult = Awaited<
  ReturnType<typeof loadCashFlowForecast>
>;

export default function CashFlowForecastClient(props: Parameters<typeof BookView>[0]) {
  return <BookView key={props.bookId} {...props} />;
}

function BookView({
  bookId,
  language,
}: {
  bookId: string;
  language: "zh" | "en" | "ms";
}) {
  const t = financialPlanningTranslations[language];

  const [openingBalance, setOpeningBalance] = useState("");
  const [period, setPeriod] = useState<ForecastPeriod>(30);
  const [scenario, setScenario] =
    useState<ForecastScenario>("expected");

  const [result, setResult] =
    useState<ForecastResult | null>(null);

  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const [available, setAvailable] = useState(false);

  const generation = useRef(0);

  function invalidate() {
    generation.current++;
    setResult(null);
    setLoading(false);
    setFailed(false);
  }

  useEffect(() => {
    function update() {
      const active =
        navigator.onLine &&
        document.visibilityState === "visible";

      setAvailable(active);

      if (!active) {
        generation.current++;
        setResult(null);
        setLoading(false);
      }
    }

    update();

    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    document.addEventListener("visibilitychange", update);

    const counter = generation;
    return () => {
      counter.current++;
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
      document.removeEventListener("visibilitychange", update);
    };
  }, [bookId]);

  async function calculate() {
    if (!available || loading) return;

    const request = ++generation.current;

    setResult(null);
    setFailed(false);
    setLoading(true);

    try {
      parseOpeningBalance(openingBalance);

      const data = await loadCashFlowForecast({
        bookId,
        openingBalance,
        period,
        scenario,
      });

      if (request === generation.current) {
        setResult(data);
      }
    } catch {
      if (request === generation.current) {
        setFailed(true);
      }
    } finally {
      if (request === generation.current) {
        setLoading(false);
      }
    }
  }

  const visibleResult =
    available &&
    result?.bookId === bookId &&
    result.period === period &&
    result.scenario === scenario
      ? result
      : null;

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold text-emerald-900">
        {t.forecast}
      </h1>

      <section className="space-y-4 rounded-2xl border bg-white p-4">
        <label className="block text-sm font-medium">
          {t.openingBalance}

          <input
            type="text"
            inputMode="decimal"
            autoComplete="off"
            maxLength={14}
            value={openingBalance}
            placeholder="RM 0.00"
            onChange={event => {
              invalidate();
              setOpeningBalance(event.target.value);
            }}
            className="mt-2 w-full rounded-xl border p-3 text-lg"
          />
        </label>

        <p className="text-xs text-slate-500">
          {t.manualBalance}
        </p>

        <div className="grid grid-cols-3 gap-2">
          {FORECAST_PERIODS.map(value => (
            <button
              key={value}
              type="button"
              aria-pressed={period === value}
              onClick={() => {
                invalidate();
                setPeriod(value);
              }}
              className={
                period === value
                  ? "rounded-xl bg-emerald-700 p-3 text-sm text-white"
                  : "rounded-xl border p-3 text-sm"
              }
            >
              {value} {t.days}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-2">
          {(["expected", "conservative"] as const).map(value => (
            <button
              key={value}
              type="button"
              aria-pressed={scenario === value}
              onClick={() => {
                invalidate();
                setScenario(value);
              }}
              className={
                scenario === value
                  ? "rounded-xl border border-emerald-600 bg-emerald-50 p-3 text-sm"
                  : "rounded-xl border p-3 text-sm"
              }
            >
              {t[value]}
            </button>
          ))}
        </div>

        <button
          type="button"
          disabled={loading || !available || !openingBalance.trim()}
          onClick={calculate}
          className="w-full rounded-xl bg-emerald-700 p-3 font-semibold text-white disabled:opacity-50"
        >
          {loading ? t.loading : t.calculate}
        </button>

        {failed && (
          <p className="text-sm text-red-600">
            {t.failed}
          </p>
        )}
      </section>

      {visibleResult && (
        <>
          <section className="rounded-2xl bg-emerald-900 p-5 text-white">
            <p className="text-sm text-emerald-100">
              {t.closingBalance}
            </p>

            <p className="mt-2 text-3xl font-bold">
              RM {(visibleResult.closingBalanceCents / 100).toFixed(2)}
            </p>
          </section>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border bg-white p-4">
              <p className="text-xs text-slate-500">{t.income}</p>
              <FinancialAmount
                cents={visibleResult.totalIncomeCents}
                tone="income"
              />
            </div>

            <div className="rounded-xl border bg-white p-4">
              <p className="text-xs text-slate-500">{t.expense}</p>
              <FinancialAmount
                cents={visibleResult.totalExpenseCents}
                tone="expense"
              />
            </div>
          </div>

          <CashFlowWarning
            forecast={visibleResult}
            language={language}
          />

          <CashFlowChart
            days={visibleResult.days}
            openingBalanceCents={visibleResult.openingBalanceCents}
          />
        </>
      )}

      <p className="text-xs text-slate-500">{t.notice}</p>
      <p className="text-xs text-slate-500">{t.recurringNotice}</p>
    </div>
  );
}
