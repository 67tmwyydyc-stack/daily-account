"use client";

import { useEffect, useState } from "react";

import {
  FIXED_EXPENSE_FEATURES,
  type FixedExpensePeriod,
} from "@/lib/fixed-expenses/config";

import {
  loadFixedExpenseAnalysis,
  type FixedExpenseAnalysis,
} from "@/lib/fixed-expenses/analysis-service";

import FixedExpenseOverview from "./fixed-expense-overview";
import FixedIncomeTrend from "./fixed-income-trend";
import FixedExpenseManagement from "./fixed-expense-management";
import FixedExpensePeriodSelector from "./fixed-expense-period-selector";

const labels = {
  zh: {
    refresh: "刷新",
    loading: "读取中",
    failed: "暂时无法读取资料",
  },
  en: {
    refresh: "Refresh",
    loading: "Loading",
    failed: "Unable to load data",
  },
  ms: {
    refresh: "Muat Semula",
    loading: "Memuatkan",
    failed: "Tidak dapat memuatkan data",
  },
} as const;

export default function FixedExpenseClient({
  bookId,
  language,
}: {
  bookId: string;
  language: "zh" | "en" | "ms";
}) {
  const t = labels[language];

  const [period, setPeriod] =
    useState<FixedExpensePeriod>(3);

  const [data, setData] =
    useState<FixedExpenseAnalysis | null>(null);

  const [available, setAvailable] = useState(false);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    function availability() {
      setData(null);

      setAvailable(
        navigator.onLine &&
        document.visibilityState === "visible"
      );

      setRevision(value => value + 1);
    }

    availability();

    window.addEventListener("online", availability);
    window.addEventListener("offline", availability);

    document.addEventListener(
      "visibilitychange",
      availability
    );

    return () => {
      window.removeEventListener("online", availability);
      window.removeEventListener("offline", availability);

      document.removeEventListener(
        "visibilitychange",
        availability
      );
    };
  }, []);

  useEffect(() => {
    if (
      !available ||
      !FIXED_EXPENSE_FEATURES.enabled
    ) return;

    let active = true;

    async function load() {
      setData(null);
      setLoading(true);
      setFailed(false);

      try {
        const result =
          await loadFixedExpenseAnalysis(bookId, period);

        if (
          active &&
          navigator.onLine &&
          document.visibilityState === "visible" &&
          result.bookId === bookId.toLowerCase() &&
          result.period === period
        ) {
          setData(result);
        }
      } catch {
        if (active) setFailed(true);
      } finally {
        if (active) setLoading(false);
      }
    }

    void load();

    return () => {
      active = false;
    };
  }, [bookId, period, revision, available]);

  if (!FIXED_EXPENSE_FEATURES.enabled) {
    return null;
  }

  const visible =
    available &&
    data?.bookId === bookId.toLowerCase() &&
    data.period === period
      ? data
      : null;

  return (
    <div className="space-y-5">
      <FixedExpensePeriodSelector
        period={period}
        language={language}
        disabled={!available || loading}
        onChange={value => {
          setData(null);
          setPeriod(value);
        }}
      />

      <button
        type="button"
        disabled={!available || loading}
        onClick={() => {
          setData(null);
          setRevision(value => value + 1);
        }}
        className="min-h-11 rounded-xl border px-4 text-sm"
      >
        {t.refresh}
      </button>

      {!available || failed ? (
        <p role="alert" className="text-sm">
          {t.failed}
        </p>
      ) : loading ? (
        <p role="status">{t.loading}</p>
      ) : visible ? (
        <>
          <FixedExpenseOverview
            summary={visible.summary}
            monthlyIncomeCents={
              visible.income.averageIncomeCents
            }
            language={language}
          />

          <FixedIncomeTrend
            income={visible.income}
            language={language}
          />

          <FixedExpenseManagement
            key={`${bookId}:${period}:${revision}`}
            bookId={bookId}
            items={visible.items}
            language={language}
            onChanged={() => {
              setData(null);
              setRevision(value => value + 1);
            }}
          />
        </>
      ) : null}
    </div>
  );
}
