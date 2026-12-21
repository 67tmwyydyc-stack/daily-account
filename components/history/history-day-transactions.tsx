"use client";

import { useEffect, useState } from "react";

import {
  ReceiptText,
  Paperclip,
  LoaderCircle,
  RefreshCw,
} from "lucide-react";

import { useLanguage } from "@/lib/language";

import {
  formatMoney,
  type AccountTransaction,
} from "@/lib/transactions/config";

import { getTransactions } from "@/lib/transactions/api";

import type {
  DailySettlement,
} from "@/lib/settlements/api";

import AttachmentPanel from "@/components/attachments/attachment-panel";

const translations = {
  en: {
    title: "Daily Transactions",
    all: "All",
    income: "Income",
    expense: "Expenses",
    account: "Fund Account",
    category: "Category",
    notes: "Notes",
    attachments: "View Attachments",
    hideAttachments: "Hide Attachments",
    empty: "No transactions found.",
    loading: "Loading transactions...",
    error: "Unable to load transactions.",
    retry: "Retry",
    unclassified: "Unclassified",
    unknown: "Account name unavailable",
    current: "Current saved transactions and attachments.",
    reopened: "This day has been reopened. Current transactions may differ from the previous settlement.",
    count: "Transactions",
    more: "Load More",
    refresh: "Refresh",
  },
  zh: {
    title: "当天交易明细",
    all: "全部",
    income: "收入",
    expense: "开销",
    account: "资金账户",
    category: "分类",
    notes: "备注",
    attachments: "查看账单附件",
    hideAttachments: "收起账单附件",
    empty: "没有交易记录。",
    loading: "正在读取交易...",
    error: "无法读取交易记录。",
    retry: "重试",
    unclassified: "未分类账户",
    unknown: "账户名称不可用",
    current: "这里显示目前保存的交易及附件。",
    reopened: "当天账目已重新开启，目前交易可能与上一次结算不同。",
    count: "交易数量",
    more: "查看更多",
    refresh: "刷新",
  },
  ms: {
    title: "Butiran Transaksi Harian",
    all: "Semua",
    income: "Pendapatan",
    expense: "Perbelanjaan",
    account: "Akaun Dana",
    category: "Kategori",
    notes: "Nota",
    attachments: "Lihat Lampiran",
    hideAttachments: "Sembunyikan Lampiran",
    empty: "Tiada transaksi dijumpai.",
    loading: "Memuatkan transaksi...",
    error: "Gagal memuatkan transaksi.",
    retry: "Cuba Semula",
    unclassified: "Belum dikategorikan",
    unknown: "Nama akaun tidak tersedia",
    current: "Transaksi dan lampiran yang disimpan sekarang.",
    reopened: "Akaun telah dibuka semula. Transaksi semasa mungkin berbeza daripada penutupan sebelumnya.",
    count: "Bilangan Transaksi",
    more: "Lihat Lagi",
    refresh: "Muat Semula",
  },
};

type Filter = "all" | "income" | "expense";

type Props = {
  bookId: string;
  settlement: DailySettlement;
};

export default function HistoryDayTransactions({
  bookId,
  settlement,
}: Props) {
  const { language } = useLanguage();
  const t = translations[language];

  const [open, setOpen] = useState(false);

  const [records, setRecords] =
    useState<AccountTransaction[]>([]);

  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [reload, setReload] = useState(0);

  const [filter, setFilter] =
    useState<Filter>("all");

  const [attachmentId, setAttachmentId] =
    useState<string | null>(null);

  const [visibleCount, setVisibleCount] =
    useState(30);

  const date = settlement.settlement_date;

  useEffect(() => {
    if (!open) return;

    let active = true;

    async function load() {
      setLoading(true);
      setFailed(false);
      setRecords([]);
      setAttachmentId(null);

      try {
        const data = await getTransactions(
          bookId,
          date
        );

        if (active) {
          setRecords(
            data.filter(
              (row) =>
                row.book_id === bookId &&
                row.transaction_date === date &&
                !row.is_deleted
            )
          );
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
  }, [open, bookId, date, reload]);

  const filtered = records.filter(
    (row) =>
      filter === "all" ||
      row.transaction_type === filter
  );

  function getAccountName(
    transaction: AccountTransaction
  ): string {
    if (!transaction.fund_account_id) {
      return t.unclassified;
    }

    const snapshot =
      settlement.fund_account_snapshot;

    if (
      !snapshot ||
      snapshot.schema_version !== 1 ||
      snapshot.date !== date ||
      snapshot.settlement_version !==
        settlement.settlement_version ||
      !Array.isArray(snapshot.accounts)
    ) {
      return t.unknown;
    }

    const account = snapshot.accounts.find(
      (row) =>
        row.account_id ===
        transaction.fund_account_id
    );

    return account?.account_name || t.unknown;
  }

  function formatTime(value: string): string {
    const time = new Date(value);

    if (!Number.isFinite(time.getTime())) {
      return "";
    }

    return new Intl.DateTimeFormat(
      language === "zh"
        ? "zh-MY"
        : language === "ms"
          ? "ms-MY"
          : "en-MY",
      {
        timeStyle: "short",
        timeZone: "Asia/Kuala_Lumpur",
      }
    ).format(time);
  }

  return (
    <details
      open={open}
      onToggle={(event) => {
        const next = event.currentTarget.open;

        if (next !== open) {
          if (next) {
            setLoading(true);
            setVisibleCount(30);
          }

          setOpen(next);
          setAttachmentId(null);
        }
      }}
      className="rounded-xl border border-[#DDE5DB] bg-[#F7F8F3] p-3"
    >
      <summary className="cursor-pointer text-sm font-semibold text-[#174D3B]">
        {t.title}
      </summary>

      {open && (
        <div className="mt-4 space-y-4">

          <p className="text-xs leading-5 text-[#68786F]">
            {t.current}
          </p>

          {settlement.status === "reopened" && (
            <p className="rounded-xl bg-amber-50 p-3 text-xs leading-5 text-amber-800">
              {t.reopened}
            </p>
          )}

          <div className="grid grid-cols-3 gap-2">

            {(["all", "income", "expense"] as Filter[]).map(
              (item) => (
                <button
                  key={item}
                  type="button"
                  aria-pressed={filter === item}
                  onClick={() => {
                    setFilter(item);
                    setVisibleCount(30);
                    setAttachmentId(null);
                  }}
                  className={`rounded-lg px-2 py-2 text-xs font-semibold ${
                    filter === item
                      ? "bg-[#174D3B] text-white"
                      : "border border-[#DDE5DB] bg-white text-[#68786F]"
                  }`}
                >
                  {t[item]}
                </button>
              )
            )}

          </div>

          <div className="flex items-center justify-between gap-2">

            <span className="text-xs text-[#68786F]">
              {t.count}: {loading || failed ? "—" : filtered.length}
            </span>

            <button
              type="button"
              disabled={loading}
              onClick={() => {
                setLoading(true);
                setReload((value) => value + 1);
              }}
              className="flex items-center gap-2 text-xs font-semibold text-[#174D3B] disabled:opacity-40"
            >
              <RefreshCw size={15} />
              {t.refresh}
            </button>

          </div>

          {loading ? (
            <div
              role="status"
              className="flex items-center justify-center gap-2 py-6 text-sm text-[#68786F]"
            >
              <LoaderCircle
                size={20}
                className="animate-spin"
              />
              {t.loading}
            </div>
          ) : failed ? (
            <div
              role="alert"
              className="space-y-3 rounded-xl bg-red-50 p-4 text-sm text-red-700"
            >
              <p>{t.error}</p>

              <button
                type="button"
                onClick={() => {
                  setLoading(true);
                  setReload((value) => value + 1);
                }}
                className="font-semibold underline"
              >
                {t.retry}
              </button>
            </div>
          ) : filtered.length === 0 ? (
            <p className="py-6 text-center text-sm text-[#68786F]">
              {t.empty}
            </p>
          ) : (
            <div className="space-y-3">

              {filtered
                .slice(0, visibleCount)
                .map((transaction) => {
                  const income =
                    transaction.transaction_type === "income";

                  const expanded =
                    attachmentId === transaction.id;

                  return (
                    <article
                      key={transaction.id}
                      className="space-y-3 rounded-xl border border-[#DDE5DB] bg-white p-4"
                    >

                      <div className="flex items-start justify-between gap-3">

                        <div className="flex min-w-0 items-start gap-2">

                          <ReceiptText
                            size={20}
                            className="mt-1 shrink-0 text-[#174D3B]"
                          />

                          <div className="min-w-0">

                            <p className="break-words text-sm font-bold">
                              {transaction.title || "—"}
                            </p>

                            <p className="mt-1 text-xs text-[#68786F]">
                              {income ? t.income : t.expense}
                              {" · "}
                              {formatTime(transaction.created_at)}
                            </p>

                          </div>

                        </div>

                        <strong
                          className={`break-all text-right text-sm tabular-nums ${
                            income
                              ? "text-green-700"
                              : "text-red-600"
                          }`}
                        >
                          {income ? "+" : "-"}
                          {formatMoney(
                            Number(transaction.amount)
                          )}
                        </strong>

                      </div>

                      <div className="space-y-1 break-words text-xs leading-5 text-[#68786F]">

                        <p>
                          {t.account}: {getAccountName(transaction)}
                        </p>

                        <p>
                          {t.category}: {transaction.category || "—"}
                        </p>

                        {transaction.notes && (
                          <p className="whitespace-pre-wrap">
                            {t.notes}: {transaction.notes}
                          </p>
                        )}

                      </div>

                      <button
                        type="button"
                        aria-expanded={expanded}
                        onClick={() =>
                          setAttachmentId(
                            expanded
                              ? null
                              : transaction.id
                          )
                        }
                        className="flex items-center gap-2 rounded-lg border border-[#DDE5DB] px-3 py-2 text-xs font-semibold text-[#174D3B]"
                      >
                        <Paperclip size={15} />

                        {expanded
                          ? t.hideAttachments
                          : t.attachments}
                      </button>

                      {expanded && (
                        <AttachmentPanel bookId={bookId}
                          key={transaction.id}
                          transactionId={transaction.id}
                          locked={true}
                        />
                      )}

                    </article>
                  );
                })}

              {visibleCount < filtered.length && (
                <button
                  type="button"
                  onClick={() =>
                    setVisibleCount((value) => value + 30)
                  }
                  className="w-full rounded-xl border border-[#DDE5DB] bg-white py-3 text-sm font-semibold text-[#174D3B]"
                >
                  {t.more}
                </button>
              )}

            </div>
          )}

        </div>
      )}

    </details>
  );
}