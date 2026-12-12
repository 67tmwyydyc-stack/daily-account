"use client";

import { useEffect, useRef, useState } from "react";

import {
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import type {
  ScheduledBill,
} from "@/lib/scheduled-bills/config";

import {
  getUpcomingBills,
} from "@/lib/scheduled-bills/api";

import {
  scheduledBillTranslations,
} from "@/lib/scheduled-bills/translations";

import BillCard from "./bill-card";

type Props = {
  bookId: string;
  language: "zh" | "en" | "ms";
  revision?: number;
  onSelect: (bill: ScheduledBill) => void;
  onViewAll: () => void;
};

export default function UpcomingBills(props: Props) {
  return (
    <UpcomingBillsContent
      key={props.bookId}
      {...props}
    />
  );
}

function UpcomingBillsContent({
  bookId,
  language,
  revision = 0,
  onSelect,
  onViewAll,
}: Props) {
  const t = scheduledBillTranslations[language];

  const [bills, setBills] = useState<ScheduledBill[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let disposed = false;
    let requestId = 0;

    async function load() {
      const current = ++requestId;

      try {
        const result = await getUpcomingBills(bookId);

        if (!disposed && current === requestId) {
          setBills(result.slice(0, 6));
          setFailed(false);
        }
      } catch {
        if (!disposed && current === requestId) {
          setBills([]);
          setFailed(true);
        }
      } finally {
        if (!disposed && current === requestId) {
          setLoading(false);
        }
      }
    }

    void load();

    function onFocus() {
      void load();
    }

    window.addEventListener("focus", onFocus);
    window.addEventListener("online", onFocus);

    function onOffline() {
      requestId += 1;
      setBills([]);
      setFailed(true);
      setLoading(false);
    }

    window.addEventListener("offline", onOffline);

    const timer = window.setInterval(load, 60000);

    return () => {
      disposed = true;
      window.removeEventListener("focus", onFocus);
      window.removeEventListener("online", onFocus);
      window.removeEventListener("offline", onOffline);
      window.clearInterval(timer);
    };
  }, [bookId, revision]);

  function scroll(direction: number) {
    scrollRef.current?.scrollBy({
      left: direction * 336,
      behavior: "smooth",
    });
  }

  return (
    <section className="min-w-0 rounded-2xl border border-gray-200 bg-white p-4">
      <div className="mb-4 flex items-center justify-between gap-2">
        <h2 className="font-semibold text-gray-900">
          {t.upcoming}
        </h2>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onViewAll}
            className="text-xs font-medium text-[#174D3B]"
          >
            {t.viewAll}
          </button>

          <button
            type="button"
            aria-label={language === "zh" ? "向左" : language === "ms" ? "Kiri" : "Previous"}
            onClick={() => scroll(-1)}
            className="rounded-full border border-gray-200 p-1 text-gray-700"
          >
            <ChevronLeft size={16} />
          </button>

          <button
            type="button"
            aria-label={language === "zh" ? "向右" : language === "ms" ? "Kanan" : "Next"}
            onClick={() => scroll(1)}
            className="rounded-full border border-gray-200 p-1 text-gray-700"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      {loading ? (
        <div className="h-32 animate-pulse rounded-xl bg-gray-100" />
      ) : failed ? (
        <p className="py-6 text-center text-sm text-red-600">
          {t.failed}
        </p>
      ) : bills.length === 0 ? (
        <p className="py-6 text-center text-sm text-gray-500">
          {t.empty}
        </p>
      ) : (
        <div
          ref={scrollRef}
          className="flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2"
        >
          {bills.map((bill) => (
            <BillCard
              key={bill.id}
              bill={bill}
              language={language}
              compact
              onClick={() => onSelect(bill)}
            />
          ))}
        </div>
      )}
    </section>
  );
}