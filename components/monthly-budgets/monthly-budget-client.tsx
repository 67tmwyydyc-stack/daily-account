"use client";

import { useEffect, useState } from "react";

import { MONTHLY_BUDGET_FEATURES } from "@/lib/monthly-budgets/config";
import { getMonthlyBudgetSnapshot } from "@/lib/monthly-budgets/api";
import { getCurrentBudgetMonth } from "@/lib/monthly-budgets/validation";
import { monthlyBudgetTranslations } from "@/lib/monthly-budgets/translations";

import type { MonthlyBudgetSnapshot } from "@/lib/monthly-budgets/types";

import BudgetManagement from "./budget-management";
import BudgetMonthSelector from "./budget-month-selector";

type Language = keyof typeof monthlyBudgetTranslations;

export default function MonthlyBudgetClient({
  bookId,
  language,
}: {
  bookId: string;
  language: Language;
}) {
  const t = monthlyBudgetTranslations[language];

  const [month, setMonth] = useState(
    getCurrentBudgetMonth
  );

  const [snapshot, setSnapshot] =
    useState<MonthlyBudgetSnapshot | null>(null);

  const [available, setAvailable] = useState(false);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    function updateAvailability() {
      setSnapshot(null);

      setAvailable(
        navigator.onLine &&
        document.visibilityState === "visible"
      );

      setRevision(value => value + 1);
    }

    updateAvailability();

    window.addEventListener("online", updateAvailability);
    window.addEventListener("offline", updateAvailability);
    document.addEventListener(
      "visibilitychange",
      updateAvailability
    );

    return () => {
      window.removeEventListener("online", updateAvailability);
      window.removeEventListener("offline", updateAvailability);
      document.removeEventListener(
        "visibilitychange",
        updateAvailability
      );
    };
  }, []);

  useEffect(() => {
    if (
      !available ||
      !MONTHLY_BUDGET_FEATURES.enabled
    ) {
      return;
    }

    let active = true;

    async function load() {
      setSnapshot(null);
      setLoading(true);
      setFailed(false);

      try {
        const result =
          await getMonthlyBudgetSnapshot(bookId, month);

        if (
          active &&
          navigator.onLine &&
          document.visibilityState === "visible" &&
          result.bookId === bookId.toLowerCase() &&
          result.month === month
        ) {
          setSnapshot(result);
        }
      } catch {
        if (active) {
          setFailed(true);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void load();

    return () => {
      active = false;
    };
  }, [bookId, month, revision, available]);

  if (!MONTHLY_BUDGET_FEATURES.enabled) {
    return null;
  }

  const visibleSnapshot =
    available &&
    snapshot?.bookId === bookId.toLowerCase() &&
    snapshot.month === month
      ? snapshot
      : null;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-xl font-bold">
          {t.title}
        </h1>

        <button
          type="button"
          disabled={!available || loading}
          onClick={() => {
            setSnapshot(null);
            setRevision(value => value + 1);
          }}
          className="min-h-11 rounded-lg border px-4 text-sm disabled:opacity-40"
        >
          {t.refresh}
        </button>
      </div>

      <BudgetMonthSelector
        month={month}
        language={language}
        disabled={!available || loading}
        onChange={value => {
          setSnapshot(null);
          setMonth(value);
        }}
      />

      {!available ? (
        <p className="text-sm">{t.failed}</p>
      ) : loading ? (
        <p role="status" className="text-sm">{t.loading}</p>
      ) : failed ? (
        <p role="alert" className="text-sm text-red-600">
          {t.failed}
        </p>
      ) : visibleSnapshot ? (
        <BudgetManagement
          key={`${bookId}:${month}:${revision}`}
          snapshot={visibleSnapshot}
          language={language}
          onChanged={() => {
            setSnapshot(null);
            setRevision(value => value + 1);
          }}
        />
      ) : null}
    </div>
  );
}
