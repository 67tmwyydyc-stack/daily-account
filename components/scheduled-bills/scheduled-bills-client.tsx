"use client";

import { useEffect, useRef, useState } from "react";

import type {
  BillType,
  ScheduledBill,
} from "@/lib/scheduled-bills/config";

import {
  getScheduledBills,
  getScheduledBill,
  cancelScheduledBill,
} from "@/lib/scheduled-bills/api";

import {
  scheduledBillTranslations,
} from "@/lib/scheduled-bills/translations";

import BillForm from "./bill-form";
import BillTemplateManager from "./bill-template-manager";
import RecurringBillManager from "./recurring-bill-manager";
import BillPaymentPanel from "./bill-payment-panel";
import BillPaymentSummary from "./bill-payment-summary";
import BillCard from "./bill-card";
import UpcomingBills from "./upcoming-bills";

type Props = {
  bookId: string;
  language: "zh" | "en" | "ms";
  initialType?: BillType;
  initialBillId?: string | null;
};

const extra = {
  zh: {
    edit: "编辑账单",
    cancelBill: "取消账单",
    confirmCancel: "确定取消这张账单？",
    close: "关闭",
    previous: "上一页",
    next: "下一页",
    details: "账单详情",
    refresh: "刷新",
  },
  en: {
    edit: "Edit Bill",
    cancelBill: "Cancel Bill",
    confirmCancel: "Cancel this bill?",
    close: "Close",
    previous: "Previous",
    next: "Next",
    details: "Bill Details",
    refresh: "Refresh",
  },
  ms: {
    edit: "Edit Bil",
    cancelBill: "Batalkan Bil",
    confirmCancel: "Batalkan bil ini?",
    close: "Tutup",
    previous: "Sebelumnya",
    next: "Seterusnya",
    details: "Butiran Bil",
    refresh: "Muat Semula",
  },
} as const;

export default function ScheduledBillsClient(props: Props) {
  return (
    <ScheduledBillsContent
      key={`${props.bookId}:${props.initialType ?? "expense"}:${props.initialBillId ?? ""}`}
      {...props}
    />
  );
}

function ScheduledBillsContent({
  bookId,
  language,
  initialType = "expense",
  initialBillId = null,
}: Props) {
  const t = scheduledBillTranslations[language];
  const x = extra[language];

  const [type, setType] = useState<BillType>(initialType);
  const [bills, setBills] = useState<ScheduledBill[]>([]);
  const [selected, setSelected] = useState<ScheduledBill | null>(null);
  const [form, setForm] = useState<"create" | "edit" | null>(null);
  const [page, setPage] = useState(0);
  const [revision, setRevision] = useState(0);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const running = useRef(false);
  const initialSelectionCancelled = useRef(false);

  useEffect(() => {
    if (!initialBillId || initialSelectionCancelled.current) return;

    let active = true;

    async function loadInitialBill() {
      try {
        const bill = await getScheduledBill(
          bookId,
          initialBillId!
        );

        if (!active || initialSelectionCancelled.current) return;

        setType(bill.bill_type);
        setSelected(bill);
      } catch {
        if (active && !initialSelectionCancelled.current) {
          setError(t.failed);
        }
      }
    }

    void loadInitialBill();

    return () => {
      active = false;
    };
  }, [bookId, initialBillId, t.failed]);

  useEffect(() => {
    let disposed = false;

    async function load() {
      try {
        const result = await getScheduledBills(
          bookId,
          type,
          page
        );

        if (!disposed) {
          setBills(result);
          setError("");
        }
      } catch {
        if (!disposed) {
          setBills([]);
          setError(t.failed);
        }
      } finally {
        if (!disposed) {
          setLoading(false);
        }
      }
    }

    void load();

    return () => {
      disposed = true;
    };
  }, [bookId, type, page, revision, t.failed]);

  function refresh() {
    initialSelectionCancelled.current = true;
    setLoading(true);
    setBills([]);
    setSelected(null);
    setForm(null);
    setRevision((value) => value + 1);
  }

  function changeType(value: BillType) {
    if (value === type || busy) return;
    initialSelectionCancelled.current = true;

    setLoading(true);
    setBills([]);
    setType(value);
    setPage(0);
    setSelected(null);
    setForm(null);
    setError("");
  }

  function changePage(value: number) {
    if (busy || loading) return;
    initialSelectionCancelled.current = true;

    setLoading(true);
    setBills([]);
    setPage(value);
    setSelected(null);
    setForm(null);
  }

  async function cancelBill() {
    if (
      !selected ||
      selected.status !== "pending" ||
      running.current
    ) {
      return;
    }

    if (!window.confirm(x.confirmCancel)) return;

    running.current = true;
    setBusy(true);
    setError("");

    try {
      await cancelScheduledBill(selected);
      refresh();
    } catch {
      setError(t.failed);
    } finally {
      running.current = false;
      setBusy(false);
    }
  }

  const statusLabels = {
    pending: t.pending,
    partially_paid: t.partiallyPaid,
    paid: t.paid,
    cancelled: t.cancelled,
  };

  return (
    <div className="space-y-5">
      <UpcomingBills
        bookId={bookId}
        language={language}
        revision={revision}
        onSelect={(bill) => {
          if (busy || form) return;
          initialSelectionCancelled.current = true;
          setSelected(bill);
        }}
        onViewAll={() => {
          document
            .getElementById("scheduled-bill-list")
            ?.scrollIntoView({ behavior: "smooth" });
        }}
      />

      <section
        id="scheduled-bill-list"
        className="space-y-4 rounded-2xl border border-gray-200 bg-white p-4 sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-xl font-bold text-gray-900">
            {t.title}
          </h1>

          <button
            type="button"
            disabled={busy || !!form}
            onClick={() => {
              setSelected(null);
              initialSelectionCancelled.current = true;
              setForm("create");
            }}
            className="rounded-xl bg-[#174D3B] px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
          >
            + {type === "expense" ? t.addPayment : t.addReceipt}
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2 rounded-xl bg-gray-100 p-1">
          {(["expense", "income"] as const).map((value) => (
            <button
              key={value}
              type="button"
              disabled={busy || !!form}
              onClick={() => changeType(value)}
              className={
                "rounded-lg px-3 py-3 text-sm font-semibold " +
                (type === value
                  ? "bg-white text-[#174D3B] shadow-sm"
                  : "text-gray-500")
              }
            >
              {value === "expense"
                ? t.futurePayments
                : t.futureReceipts}
            </button>
          ))}
        </div>

        {!form && !selected && (
          <details className="rounded-xl border border-gray-200 p-3">
            <summary className="cursor-pointer text-sm font-semibold text-[#174D3B]">
              {language === "zh"
                ? "常用账单管理"
                : language === "ms"
                  ? "Urus Templat Bil"
                  : "Manage Bill Templates"}
            </summary>

            <div className="mt-3">
              <BillTemplateManager
                key={`${bookId}:${type}:${revision}`}
                bookId={bookId}
                billType={type}
                language={language}
              />
            </div>
          </details>
        )}

        {!form && !selected && (
          <details className="rounded-xl border border-gray-200 p-3">
            <summary className="cursor-pointer text-sm font-semibold text-[#174D3B]">
              {language === "zh"
                ? "重复账单管理"
                : language === "ms"
                  ? "Bil Berulang"
                  : "Recurring Bills"}
            </summary>

            <div className="mt-3">
              <RecurringBillManager
                key={`${bookId}:${type}:${revision}`}
                bookId={bookId}
                billType={type}
                language={language}
              />
            </div>
          </details>
        )}

        {form && (
          <BillForm
            key={form === "edit" ? selected?.id : type}
            bookId={bookId}
            billType={selected?.bill_type ?? type}
            language={language}
            bill={form === "edit" ? selected ?? undefined : undefined}
            onSaved={refresh}
            onCancel={() => setForm(null)}
          />
        )}

        {selected && !form && (
          <div className="space-y-4 rounded-2xl border border-emerald-200 bg-emerald-50/40 p-4">
            <div className="flex justify-between gap-3">
              <h2 className="font-semibold text-gray-900">
                {x.details}
              </h2>

              <button
                type="button"
                disabled={busy}
                onClick={() => { initialSelectionCancelled.current = true; setSelected(null); }}
                className="text-sm text-gray-500"
              >
                {x.close}
              </button>
            </div>

            <h3 className="break-words text-lg font-bold text-gray-900">
              {selected.title}
            </h3>

            <BillPaymentSummary
              bill={selected}
              language={language}
            />

            <dl className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <dt className="text-gray-500">{t.category}</dt>
                <dd className="break-words text-gray-900">
                  {selected.category}
                </dd>
              </div>

              <div>
                <dt className="text-gray-500">{t.dueDate}</dt>
                <dd className="text-gray-900">
                  {selected.due_date}
                </dd>
              </div>
            </dl>

            <p className="text-sm font-medium text-gray-700">
              {statusLabels[selected.status]}
            </p>

            {selected.notes && (
              <p className="whitespace-pre-wrap break-words text-sm text-gray-600">
                {selected.notes}
              </p>
            )}

            <BillPaymentPanel
              key={`${selected.id}:${selected.updated_at}`}
              bill={selected}
              language={language}
              onSaved={refresh}
            />

            {selected.status === "pending" && (
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => setForm("edit")}
                  className="rounded-lg bg-[#174D3B] px-4 py-2 text-sm text-white"
                >
                  {x.edit}
                </button>

                <button
                  type="button"
                  disabled={busy}
                  onClick={cancelBill}
                  className="rounded-lg border border-red-200 px-4 py-2 text-sm text-red-600"
                >
                  {x.cancelBill}
                </button>
              </div>
            )}
          </div>
        )}

        {error && (
          <p role="alert" className="text-sm text-red-600">
            {error}
          </p>
        )}

        <div className="flex justify-end">
          <button
            type="button"
            disabled={busy || !!form || loading}
            onClick={refresh}
            className="text-sm font-medium text-[#174D3B]"
          >
            {x.refresh}
          </button>
        </div>

        {loading ? (
          <div className="h-32 animate-pulse rounded-xl bg-gray-100" />
        ) : bills.length === 0 ? (
          <p className="py-8 text-center text-sm text-gray-500">
            {error ? t.failed : t.empty}
          </p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {bills.map((bill) => (
              <BillCard
                key={bill.id}
                bill={bill}
                language={language}
                onClick={() => {
                  if (busy || form) return;
          initialSelectionCancelled.current = true;
                  setSelected(bill);
                }}
              />
            ))}
          </div>
        )}

        <div className="flex items-center justify-between border-t border-gray-100 pt-4">
          <button
            type="button"
            disabled={page === 0 || loading || busy || !!form}
            onClick={() => changePage(page - 1)}
            className="rounded-lg border border-gray-200 px-3 py-2 text-sm disabled:opacity-40"
          >
            {x.previous}
          </button>

          <span className="text-sm text-gray-500">
            {page + 1}
          </span>

          <button
            type="button"
            disabled={bills.length < 50 || loading || busy || !!form}
            onClick={() => changePage(page + 1)}
            className="rounded-lg border border-gray-200 px-3 py-2 text-sm disabled:opacity-40"
          >
            {x.next}
          </button>
        </div>
      </section>
    </div>
  );
}