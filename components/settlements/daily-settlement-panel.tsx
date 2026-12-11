"use client";

import { useState } from "react";

import {
  Calculator,
  Lock,
  LockOpen,
  CheckCircle2,
  CircleHelp,
  LoaderCircle,
} from "lucide-react";

import { useLanguage } from "@/lib/language";

import {
  formatMoney,
  getMalaysiaDate,
  type TransactionTotals,
} from "@/lib/transactions/config";

import {
  isValidReopenReason,
  type DailySettlement,
} from "@/lib/settlements/api";

const translations = {
  en: {
    title: "Daily Settlement",
    unsettled: "Not Settled",
    settled: "Settled",
    reopened: "Reopened",
    income: "Total Income",
    expense: "Total Cost",
    net: "Net Income",
    count: "Transactions",
    settle: "Settle Account",
    confirm: "Confirm Settlement",
    reopen: "Reopen Account",
    confirmReopen: "Confirm Reopening",
    reason: "Reason for reopening (required)",
    cancel: "Cancel",
    version: "Settlement Version",
    settledAt: "Settled At",
    processing: "Processing...",
    help: "How to use",
    guide: "Add all income and expenses for the selected date. Check the totals before settling. Settled transactions cannot be changed unless the account is reopened.",
    settleHint: "The database will calculate the final totals and protect the transactions from changes.",
    reopenHint: "Reopen the account to correct transactions, then settle it again.",
    future: "Future dates cannot be settled.",
    previous: "Previous settlement",
    unavailable: "Settlement status unavailable. Please refresh.",
    error: "Operation failed. Refresh and check the settlement status before retrying.",
  },
  zh: {
    title: "每日结算",
    unsettled: "未结算",
    settled: "已结算",
    reopened: "已重新开启",
    income: "总收入",
    expense: "总开销",
    net: "净收入",
    count: "交易数量",
    settle: "每日结算",
    confirm: "确认结算",
    reopen: "重新开启账目",
    confirmReopen: "确认重新开启",
    reason: "重新开启原因（必填）",
    cancel: "取消",
    version: "结算版本",
    settledAt: "结算时间",
    processing: "正在处理...",
    help: "使用教学",
    guide: "添加所选日期的所有收入及开销，确认金额正确后进行结算。结算后不能修改交易，必须重新开启账目才可以修改。",
    settleHint: "数据库将重新计算最终金额，并保护当天交易不被修改。",
    reopenHint: "重新开启后可以修改交易，完成后请再次结算。",
    future: "不能结算未来日期。",
    previous: "上一次结算",
    unavailable: "无法读取结算状态，请刷新。",
    error: "操作失败，请刷新并确认结算状态后再试。",
  },
  ms: {
    title: "Penutupan Akaun Harian",
    unsettled: "Belum Ditutup",
    settled: "Ditutup",
    reopened: "Dibuka Semula",
    income: "Jumlah Pendapatan",
    expense: "Jumlah Kos",
    net: "Pendapatan Bersih",
    count: "Bilangan Transaksi",
    settle: "Tutup Akaun",
    confirm: "Sahkan Penutupan",
    reopen: "Buka Semula Akaun",
    confirmReopen: "Sahkan Pembukaan Semula",
    reason: "Sebab pembukaan semula (wajib)",
    cancel: "Batal",
    version: "Versi Penutupan",
    settledAt: "Masa Penutupan",
    processing: "Sedang diproses...",
    help: "Panduan Penggunaan",
    guide: "Masukkan semua pendapatan dan perbelanjaan bagi tarikh dipilih. Semak jumlah sebelum menutup akaun. Transaksi hanya boleh diubah selepas akaun dibuka semula.",
    settleHint: "Pangkalan data akan mengira jumlah akhir dan melindungi transaksi daripada perubahan.",
    reopenHint: "Buka semula akaun untuk membetulkan transaksi, kemudian tutup akaun sekali lagi.",
    future: "Tarikh akan datang tidak boleh ditutup.",
    previous: "Penutupan Sebelumnya",
    unavailable: "Status tidak tersedia. Sila muat semula.",
    error: "Operasi gagal. Muat semula dan semak status sebelum mencuba lagi.",
  },
};

type Props = {
  date: string;
  settlement: DailySettlement | null;
  totals: TransactionTotals;
  loading: boolean;
  unavailable: boolean;
  busy: boolean;
  onSettle: () => Promise<void>;
  onReopen: (reason: string) => Promise<void>;
  canReopen?: boolean;
};

export default function DailySettlementPanel({
  date,
  settlement,
  totals,
  loading,
  unavailable,
  busy,
  onSettle,
  onReopen,
  canReopen = true,
}: Props) {
  const { language } = useLanguage();
  const t = translations[language];

  const [showHelp, setShowHelp] = useState(false);

  const [mode, setMode] = useState<
    "settle" | "reopen" | null
  >(null);

  const [reason, setReason] = useState("");
  const [failed, setFailed] = useState(false);
  const [processing, setProcessing] = useState(false);

  const settled = settlement?.status === "settled";
  const reopened = settlement?.status === "reopened";

  const future = date > getMalaysiaDate();

  const disabled =
    busy || loading || unavailable || processing;

  const displayedTotals =
    settled && settlement
      ? {
          totalIncome: settlement.total_income,
          totalExpense: settlement.total_expense,
          netIncome: settlement.net_income,
          transactionCount: settlement.transaction_count,
        }
      : totals;

  const status = settled
    ? t.settled
    : reopened
      ? t.reopened
      : t.unsettled;

  function openConfirmation(
    nextMode: "settle" | "reopen"
  ) {
    if (disabled || future) return;
    if (nextMode === "reopen" && !canReopen) return;

    setReason("");
    setFailed(false);
    setMode(nextMode);
  }

  async function confirmAction() {
    if (disabled || future || !mode) return;
    if (mode === "reopen" && !canReopen) return;

    if (
      mode === "reopen" &&
      !isValidReopenReason(reason)
    ) {
      return;
    }

    setProcessing(true);
    setFailed(false);

    try {
      if (mode === "settle") {
        await onSettle();
      } else {
        await onReopen(reason.trim());
      }

      setMode(null);
      setReason("");
    } catch {
      setFailed(true);
    } finally {
      setProcessing(false);
    }
  }

  return (
    <section className="rounded-2xl border border-[#DDE5DB] bg-white p-5 sm:p-6">

      <div className="flex flex-wrap items-center justify-between gap-3">

        <div className="flex items-center gap-2">

          <Calculator
            size={22}
            className="text-[#174D3B]"
          />

          <h3 className="text-lg font-bold">
            {t.title}
          </h3>

        </div>

        <button
          type="button"
          onClick={() =>
            setShowHelp((value) => !value)
          }
          aria-expanded={showHelp}
          className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-[#68786F] hover:bg-[#EDF2EB]"
        >
          <CircleHelp size={18} />
          {t.help}
        </button>

      </div>

      {showHelp && (
        <div className="mt-4 rounded-xl bg-[#F7F8F3] p-4 text-sm leading-6 text-[#68786F]">
          {t.guide}
        </div>
      )}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">

        <p className="text-sm text-[#68786F]">
          {date}
        </p>

        {!loading && !unavailable && (
          <span
            className={`flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold ${
              settled
                ? "bg-green-50 text-green-700"
                : "bg-amber-50 text-amber-700"
            }`}
          >
            {settled ? (
              <Lock size={14} />
            ) : (
              <LockOpen size={14} />
            )}

            {status}
          </span>
        )}

      </div>

      {loading ? (
        <div
          role="status"
          className="flex justify-center py-8"
        >
          <LoaderCircle
            size={26}
            className="animate-spin text-[#174D3B]"
          />
        </div>
      ) : unavailable ? (
        <p
          role="alert"
          className="mt-4 rounded-xl bg-red-50 p-4 text-sm text-red-700"
        >
          {t.unavailable}
        </p>
      ) : (
        <>

          <div className="mt-5 space-y-3 rounded-xl bg-[#F7F8F3] p-4">

            <div className="flex justify-between gap-3 text-sm">
              <span>{t.income}</span>
              <strong className="text-green-700">
                {formatMoney(displayedTotals.totalIncome)}
              </strong>
            </div>

            <div className="flex justify-between gap-3 text-sm">
              <span>{t.expense}</span>
              <strong className="text-red-600">
                {formatMoney(displayedTotals.totalExpense)}
              </strong>
            </div>

            <div className="flex justify-between gap-3 text-sm">
              <span>{t.count}</span>
              <strong>
                {displayedTotals.transactionCount}
              </strong>
            </div>

            <div className="border-t border-[#DDE5DB] pt-4">

              <p className="text-sm text-[#68786F]">
                {t.net}
              </p>

              <p
                className={`mt-1 break-words text-3xl font-bold tabular-nums ${
                  displayedTotals.netIncome < 0
                    ? "text-red-600"
                    : "text-[#174D3B]"
                }`}
              >
                {formatMoney(displayedTotals.netIncome)}
              </p>

            </div>

          </div>

          {settlement && (
            <div className="mt-4 space-y-2 text-xs text-[#68786F]">

              {reopened && (
                <p className="font-semibold">
                  {t.previous}
                </p>
              )}

              <p>
                {t.version}: {settlement.settlement_version}
              </p>

              <p>
                {t.settledAt}:{" "}
                {new Intl.DateTimeFormat(
                  language === "zh"
                    ? "zh-MY"
                    : language === "ms"
                      ? "ms-MY"
                      : "en-MY",
                  {
                    dateStyle: "medium",
                    timeStyle: "short",
                    timeZone: "Asia/Kuala_Lumpur",
                  }
                ).format(
                  new Date(settlement.settled_at)
                )}
              </p>

            </div>
          )}

          {future && (
            <p className="mt-4 text-sm text-amber-700">
              {t.future}
            </p>
          )}

          {mode === null ? (
            <button
              type="button"
              disabled={disabled || future || (settled && !canReopen)}
              onClick={() =>
                openConfirmation(
                  settled ? "reopen" : "settle"
                )
              }
              className={`mt-5 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl px-4 py-3 font-semibold disabled:opacity-40 ${
                settled
                  ? "border border-[#DDE5DB] bg-white text-[#174D3B]"
                  : "bg-[#174D3B] text-white"
              }`}
            >
              {settled ? (
                <LockOpen size={19} />
              ) : (
                <CheckCircle2 size={19} />
              )}

              {settled ? t.reopen : t.settle}
            </button>
          ) : (
            <div className="mt-5 space-y-4 rounded-xl border border-[#DDE5DB] p-4">

              <h4 className="font-bold">
                {mode === "settle"
                  ? t.confirm
                  : t.confirmReopen}
              </h4>

              <p className="text-sm leading-6 text-[#68786F]">
                {mode === "settle"
                  ? t.settleHint
                  : t.reopenHint}
              </p>

              {mode === "reopen" && (
                <div>

                  <label
                    htmlFor="reopen-reason"
                    className="mb-2 block text-sm font-semibold"
                  >
                    {t.reason}
                  </label>

                  <textarea
                    id="reopen-reason"
                    rows={3}
                    maxLength={500}
                    disabled={disabled}
                    value={reason}
                    onChange={(event) =>
                      setReason(event.target.value)
                    }
                    className="w-full rounded-xl border border-[#DDE5DB] p-3 text-sm outline-none focus:border-[#51856A]"
                  />

                  <p className="mt-1 text-right text-xs text-[#68786F]">
                    {reason.length}/500
                  </p>

                </div>
              )}

              {failed && (
                <p
                  role="alert"
                  className="rounded-lg bg-red-50 p-3 text-sm text-red-700"
                >
                  {t.error}
                </p>
              )}

              <div className="flex gap-3">

                <button
                  type="button"
                  disabled={busy || processing}
                  onClick={() => {
                    setMode(null);
                    setFailed(false);
                    setReason("");
                  }}
                  className="min-h-12 flex-1 rounded-xl border border-[#DDE5DB] px-3 py-2 text-sm font-semibold"
                >
                  {t.cancel}
                </button>

                <button
                  type="button"
                  disabled={
                    disabled ||
                    future ||
                    failed ||
                    (
                      mode === "reopen" &&
                      !isValidReopenReason(reason)
                    )
                  }
                  onClick={() => void confirmAction()}
                  className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-[#174D3B] px-3 py-2 text-sm font-semibold text-white disabled:opacity-40"
                >
                  {processing && (
                    <LoaderCircle
                      size={18}
                      className="animate-spin"
                    />
                  )}

                  {processing
                    ? t.processing
                    : mode === "settle"
                      ? t.confirm
                      : t.confirmReopen}
                </button>

              </div>

            </div>
          )}

        </>
      )}

    </section>
  );
}