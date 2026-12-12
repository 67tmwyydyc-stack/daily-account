"use client";

import { getBillDisplayAmount } from "@/lib/scheduled-bills/outstanding";

import type {
  ScheduledBill,
} from "@/lib/scheduled-bills/config";

import {
  getBillDaysRemaining,
} from "@/lib/scheduled-bills/dates";

import {
  scheduledBillTranslations,
} from "@/lib/scheduled-bills/translations";

type Props = {
  bill: ScheduledBill;
  language: "zh" | "en" | "ms";
  compact?: boolean;
  onClick: () => void;
};

export default function BillCard({
  bill,
  language,
  compact = false,
  onClick,
}: Props) {
  const t = scheduledBillTranslations[language];

  const days = getBillDaysRemaining(bill.due_date);

  const active =
    bill.status === "pending" ||
    bill.status === "partially_paid";

  const expense = bill.bill_type === "expense";

  const amount = new Intl.NumberFormat("en-MY", {
    style: "currency",
    currency: "MYR",
  }).format(getBillDisplayAmount(bill));

  const statusLabels = {
    pending: t.pending,
    partially_paid: t.partiallyPaid,
    paid: t.paid,
    cancelled: t.cancelled,
  };

  const dueLabel = !active
    ? statusLabels[bill.status]
    : days < 0
      ? `${t.overdue} ${Math.abs(days)} ${t.days}`
      : days === 0
        ? t.today
        : `${days} ${t.days}`;

  const dueColor = !active
    ? "text-gray-500"
    : days < 0
      ? "text-red-600"
      : days === 0
        ? "text-amber-600"
        : "text-[#174D3B]";

  return (
    <button
      type="button"
      onClick={onClick}
      className={
        "block rounded-2xl border border-gray-200 bg-white text-left shadow-sm transition hover:border-emerald-600 hover:shadow-md " +
        (compact
          ? "w-[156px] shrink-0 snap-start overflow-hidden p-3"
          : "w-full p-4")
      }
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs text-gray-500">
          {bill.due_date}
        </span>

        <span
          className={
            "rounded-full px-2 py-1 text-[10px] font-medium " +
            (expense
              ? "bg-red-50 text-red-700"
              : "bg-emerald-50 text-emerald-700")
          }
        >
          {expense ? t.payment : t.receipt}
        </span>
      </div>

      <p className={"mt-3 text-xl font-bold tabular-nums " + dueColor}>
        {dueLabel}
      </p>

      <p
        className="mt-2 truncate text-sm font-medium text-gray-900"
        title={bill.title}
      >
        {bill.title}
      </p>

      {!compact && (
        <p className="mt-1 text-xs text-gray-500">
          {bill.category}
        </p>
      )}

      <p
        className={
          "mt-2 break-all font-bold tabular-nums " +
          (expense ? "text-red-600" : "text-emerald-700")
        }
      >
        {amount}
        {bill.status === "partially_paid" && (
          <span className="block text-[10px] font-normal text-gray-500">
            {language === "zh"
              ? "剩余金额"
              : language === "ms"
                ? "Baki"
                : "Remaining"}
          </span>
        )}
      </p>
    </button>
  );
}