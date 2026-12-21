"use client";

import {
  useEffect,
  useRef,
  useState,
} from "react";

import Link from "next/link";

// STEP 13.4.2
import HistoryDayTransactions from "@/components/history/history-day-transactions";

// STEP 13.3.2
import FundAccountSnapshot from "@/components/fund-accounts/fund-account-snapshot";

import {
  History,
  CalendarDays,
  Pencil,
  RefreshCw,
  LoaderCircle,
  ChevronRight,
  CircleHelp,
} from "lucide-react";

import { useLanguage } from "@/lib/language";

import {
  formatMoney,
  getMalaysiaDate,
  isValidTransactionDate,
} from "@/lib/transactions/config";

import type {
  DailySettlement,
} from "@/lib/settlements/api";

import {
  getSettlementHistory,
  getTransactionEditHistory,
  getSettlementEditHistory,
  type TransactionHistoryRecord,
  type SettlementHistoryRecord,
} from "@/lib/history/api";

const translations = {
  en: {
    title: "History",
    daily: "Daily Accounts",
    transactions: "Transaction Edits",
    settlements: "Settlement History",
    start: "Start Date",
    end: "End Date",
    search: "Search",
    refresh: "Refresh",
    income: "Income",
    expense: "Expenses",
    net: "Net Income",
    count: "Transactions",
    settled: "Settled",
    reopened: "Reopened",
    resettled: "Settled Again",
    created: "Created",
    updated: "Updated",
    deleted: "Deleted",
    restored: "Restored",
    version: "Version",
    reason: "Reason",
    before: "Before",
    after: "After",
    actor: "User ID",
    system: "System / Unknown",
    date: "Date",
    name: "Name",
    category: "Category",
    notes: "Notes",
    amount: "Amount",
    type: "Type",
    empty: "No records found.",
    error: "Unable to load records. Please try again.",
    invalid: "Please select a valid date range.",
    more: "Load More",
    details: "View Details",
    fundSnapshot: "Fund Account Snapshot",
    previousSnapshot: "Previous Settlement Snapshot",
    openAccount: "Open Daily Account",
    help: "How to use",
    guide: "Search daily settlement records by date. Use Transaction Edits and Settlement History to review changes. Reopened accounts show their previous settlement totals until settled again.",
    previous: "Previous settlement totals",
    back: "Back to Account",
    allDates: "All recorded changes",
  },
  zh: {
    title: "历史记录",
    daily: "每日账目",
    transactions: "交易修改",
    settlements: "结算历史",
    start: "开始日期",
    end: "结束日期",
    search: "查询",
    refresh: "刷新",
    income: "收入",
    expense: "开销",
    net: "净收入",
    count: "交易数量",
    settled: "已结算",
    reopened: "已重新开启",
    resettled: "再次结算",
    created: "新增交易",
    updated: "修改交易",
    deleted: "删除交易",
    restored: "恢复交易",
    version: "版本",
    reason: "原因",
    before: "修改前",
    after: "修改后",
    actor: "操作人员 ID",
    system: "系统 / 未知",
    date: "日期",
    name: "名称",
    category: "分类",
    notes: "备注",
    amount: "金额",
    type: "类型",
    empty: "没有历史记录。",
    error: "无法读取记录，请重试。",
    invalid: "请选择正确的日期范围。",
    more: "查看更多",
    details: "查看详情",
    fundSnapshot: "资金账户结算快照",
    previousSnapshot: "上一次结算快照",
    openAccount: "查看当天账目",
    help: "使用教学",
    guide: "通过日期查询每日结算记录。使用交易修改及结算历史查看操作记录。已重新开启的账目会显示上一次结算金额，直到再次结算。",
    previous: "上一次结算金额",
    back: "返回账本",
    allDates: "所有已记录的修改",
  },
  ms: {
    title: "Sejarah",
    daily: "Akaun Harian",
    transactions: "Perubahan Transaksi",
    settlements: "Sejarah Penutupan",
    start: "Tarikh Mula",
    end: "Tarikh Akhir",
    search: "Cari",
    refresh: "Muat Semula",
    income: "Pendapatan",
    expense: "Perbelanjaan",
    net: "Pendapatan Bersih",
    count: "Bilangan Transaksi",
    settled: "Ditutup",
    reopened: "Dibuka Semula",
    resettled: "Ditutup Semula",
    created: "Dicipta",
    updated: "Dikemas Kini",
    deleted: "Dipadam",
    restored: "Dipulihkan",
    version: "Versi",
    reason: "Sebab",
    before: "Sebelum",
    after: "Selepas",
    actor: "ID Pengguna",
    system: "Sistem / Tidak Diketahui",
    date: "Tarikh",
    name: "Nama",
    category: "Kategori",
    notes: "Nota",
    amount: "Jumlah",
    type: "Jenis",
    empty: "Tiada rekod dijumpai.",
    error: "Gagal memuatkan rekod. Sila cuba lagi.",
    invalid: "Sila pilih julat tarikh yang sah.",
    more: "Lihat Lagi",
    details: "Lihat Butiran",
    fundSnapshot: "Rekod Akaun Dana",
    previousSnapshot: "Rekod Penutupan Sebelumnya",
    openAccount: "Buka Akaun Harian",
    help: "Panduan Penggunaan",
    guide: "Cari rekod penutupan harian mengikut tarikh. Semak perubahan melalui sejarah transaksi dan penutupan. Akaun yang dibuka semula menunjukkan jumlah penutupan sebelumnya sehingga ditutup semula.",
    previous: "Jumlah penutupan sebelumnya",
    back: "Kembali ke Akaun",
    allDates: "Semua perubahan direkodkan",
  },
};

type Tab =
  | "daily"
  | "transactions"
  | "settlements";

type HistoryRecord =
  | DailySettlement
  | TransactionHistoryRecord
  | SettlementHistoryRecord;

type Props = {
  bookId: string;
  bookName: string;
};

export default function HistoryClient(props: Parameters<typeof BookView>[0]) {
  return <BookView key={props.bookId} {...props} />;
}

function BookView({
  bookId,
  bookName,
}: Props) {
  const { language } = useLanguage();
  const t = translations[language];

  const today = getMalaysiaDate();

  const [tab, setTab] = useState<Tab>("daily");

  const [startDate, setStartDate] =
    useState(`${today.slice(0, 7)}-01`);

  const [endDate, setEndDate] =
    useState(today);

  const [records, setRecords] =
    useState<HistoryRecord[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [failed, setFailed] =
    useState(false);

  const [invalid, setInvalid] =
    useState(false);

  const [hasMore, setHasMore] =
    useState(false);

  const [nextPage, setNextPage] =
    useState(0);

  const [showHelp, setShowHelp] =
    useState(false);

  const [appliedRange, setAppliedRange] =
    useState({
      start: `${today.slice(0, 7)}-01`,
      end: today,
    });

  const [reload, setReload] =
    useState(0);

  const requestId = useRef(0);
  const operation = useRef(false);

  useEffect(() => {
    const current = ++requestId.current;

    operation.current = true;

    async function load() {
      setLoading(true);
      setFailed(false);
      setRecords([]);
      setHasMore(false);
      setNextPage(0);

      try {
        const result =
          tab === "daily"
            ? await getSettlementHistory(
                bookId,
                appliedRange.start,
                appliedRange.end,
                0
              )
            : tab === "transactions"
              ? await getTransactionEditHistory(
                  bookId,
                  undefined,
                  0
                )
              : await getSettlementEditHistory(
                  bookId,
                  undefined,
                  0
                );

        if (requestId.current !== current) {
          return;
        }

        setRecords(result.records);
        setHasMore(result.hasMore);
        setNextPage(result.nextPage);
      } catch {
        if (requestId.current === current) {
          setFailed(true);
        }
      } finally {
        if (requestId.current === current) {
          operation.current = false;
          setLoading(false);
        }
      }
    }

    void load();

    const counter = requestId;
    return () => {
      counter.current++;
      operation.current = false;
    };
  }, [
    bookId,
    tab,
    appliedRange,
    reload,
  ]);

  function changeTab(nextTab: Tab) {
    if (nextTab === tab) return;

    requestId.current++;
    operation.current = false;

    setRecords([]);
    setLoading(true);
    setFailed(false);
    setHasMore(false);
    setNextPage(0);
    setInvalid(false);
    setTab(nextTab);
  }

  function search() {
    if (
      !isValidTransactionDate(startDate) ||
      !isValidTransactionDate(endDate) ||
      startDate > endDate
    ) {
      setInvalid(true);
      return;
    }

    setInvalid(false);
    setLoading(true);

    setAppliedRange({
      start: startDate,
      end: endDate,
    });
  }

  async function loadMore() {
    if (
      operation.current ||
      loading ||
      !hasMore
    ) {
      return;
    }

    const current = ++requestId.current;

    operation.current = true;

    setLoading(true);
    setFailed(false);

    try {
      const result =
        tab === "daily"
          ? await getSettlementHistory(
              bookId,
              appliedRange.start,
              appliedRange.end,
              nextPage
            )
          : tab === "transactions"
            ? await getTransactionEditHistory(
                bookId,
                undefined,
                nextPage
              )
            : await getSettlementEditHistory(
                bookId,
                undefined,
                nextPage
              );

      if (requestId.current !== current) {
        return;
      }

      setRecords((previous) => {
        const ids = new Set(
          previous.map((record) => record.id)
        );

        return [
          ...previous,
          ...result.records.filter(
            (record) => !ids.has(record.id)
          ),
        ];
      });

      setHasMore(result.hasMore);
      setNextPage(result.nextPage);
    } catch {
      if (requestId.current === current) {
        setFailed(true);
      }
    } finally {
      if (requestId.current === current) {
        operation.current = false;
        setLoading(false);
      }
    }
  }

  function formatTime(value: string) {
    const date = new Date(value);

    if (!Number.isFinite(date.getTime())) {
      return value;
    }

    return new Intl.DateTimeFormat(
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
    ).format(date);
  }

  function renderTotals(
    record: DailySettlement
  ) {
    return (
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">

        <div className="rounded-xl bg-green-50 p-3">
          <p className="text-xs text-green-700">
            {t.income}
          </p>

          <p className="mt-1 break-words font-bold text-green-700">
            {formatMoney(Number(record.total_income))}
          </p>
        </div>

        <div className="rounded-xl bg-red-50 p-3">
          <p className="text-xs text-red-700">
            {t.expense}
          </p>

          <p className="mt-1 break-words font-bold text-red-700">
            {formatMoney(Number(record.total_expense))}
          </p>
        </div>

        <div className="rounded-xl bg-[#EDF2EB] p-3">
          <p className="text-xs text-[#68786F]">
            {t.net}
          </p>

          <p className="mt-1 break-words font-bold text-[#174D3B]">
            {formatMoney(Number(record.net_income))}
          </p>
        </div>

      </div>
    );
  }

  function renderSnapshot(
    data: TransactionHistoryRecord["old_data"]
  ) {
    if (!data) {
      return <p className="text-sm">—</p>;
    }

    return (
      <div className="space-y-2 break-words text-sm">

        <p>
          {t.date}: {data.transaction_date}
        </p>

        <p>
          {t.type}: {
            data.transaction_type === "income"
              ? t.income
              : t.expense
          }
        </p>

        <p>
          {t.name}: {data.title || "—"}
        </p>

        <p>
          {t.category}: {data.category}
        </p>

        <p>
          {t.amount}:{" "}
          <strong>
            {formatMoney(Number(data.amount))}
          </strong>
        </p>

        <p className="whitespace-pre-wrap">
          {t.notes}: {data.notes || "—"}
        </p>

      </div>
    );
  }

  return (
    <section className="space-y-5">

      <div className="flex flex-wrap items-center justify-between gap-3">

        <Link
          href={`/account-books/${bookId}`}
          className="text-sm font-semibold text-[#174D3B] hover:underline"
        >
          ← {t.back}
        </Link>

        <button
          type="button"
          onClick={() =>
            setShowHelp((value) => !value)
          }
          aria-expanded={showHelp}
          className="flex items-center gap-2 rounded-lg border border-[#DDE5DB] bg-white px-3 py-2 text-sm"
        >
          <CircleHelp size={17} />
          {t.help}
        </button>

      </div>

      <div>

        <div className="flex items-center gap-3">
          <History
            size={28}
            className="text-[#174D3B]"
          />

          <h1 className="text-2xl font-bold">
            {t.title}
          </h1>
        </div>

        <p className="mt-2 break-words text-sm text-[#68786F]">
          {bookName}
        </p>

      </div>

      {showHelp && (
        <div className="rounded-xl border border-[#DDE5DB] bg-white p-4 text-sm leading-6">
          {t.guide}
        </div>
      )}

      <div className="grid grid-cols-3 gap-2 rounded-xl bg-[#E8EEE5] p-1">

        {(
          [
            "daily",
            "transactions",
            "settlements",
          ] as Tab[]
        ).map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => changeTab(item)}
            aria-pressed={tab === item}
            className={`min-h-12 rounded-lg px-2 py-2 text-xs font-semibold sm:text-sm ${
              tab === item
                ? "bg-[#174D3B] text-white"
                : "text-[#68786F]"
            }`}
          >
            {t[item]}
          </button>
        ))}

      </div>

      <div className="rounded-2xl border border-[#DDE5DB] bg-white p-4">

        {tab === "daily" ? (
          <div className="grid gap-3 sm:grid-cols-2">

            <label className="space-y-2">

              <span className="text-sm font-semibold">
                {t.start}
              </span>

              <input
                type="date"
                value={startDate}
                onChange={(event) =>
                  setStartDate(event.target.value)
                }
                className="block min-h-12 w-full rounded-xl border border-[#DDE5DB] px-3"
              />

            </label>

            <label className="space-y-2">

              <span className="text-sm font-semibold">
                {t.end}
              </span>

              <input
                type="date"
                value={endDate}
                onChange={(event) =>
                  setEndDate(event.target.value)
                }
                className="block min-h-12 w-full rounded-xl border border-[#DDE5DB] px-3"
              />

            </label>

            <button
              type="button"
              disabled={loading}
              onClick={search}
              className="min-h-12 rounded-xl bg-[#174D3B] px-4 font-semibold text-white disabled:opacity-40 sm:col-span-2"
            >
              {t.search}
            </button>

            {invalid && (
              <p
                role="alert"
                className="text-sm text-red-600 sm:col-span-2"
              >
                {t.invalid}
              </p>
            )}

          </div>
        ) : (
          <p className="text-sm text-[#68786F]">
            {t.allDates}
          </p>
        )}

        <button
          type="button"
          disabled={loading}
          onClick={() =>
            setReload((value) => value + 1)
          }
          className="mt-3 flex items-center gap-2 text-sm font-semibold text-[#174D3B] disabled:opacity-40"
        >
          <RefreshCw size={16} />
          {t.refresh}
        </button>

      </div>

      {failed && (
        <p
          role="alert"
          className="rounded-xl bg-red-50 p-4 text-sm text-red-700"
        >
          {t.error}
        </p>
      )}

      {!loading &&
        !failed &&
        records.length === 0 && (
          <div className="rounded-2xl border border-[#DDE5DB] bg-white p-8 text-center text-sm text-[#68786F]">
            {t.empty}
          </div>
        )}

      <div className="space-y-3">

        {records.map((record) => {

          if (tab === "daily") {
            const day =
              record as DailySettlement;

            return (
              <article
                key={day.id}
                className="space-y-4 rounded-2xl border border-[#DDE5DB] bg-white p-4"
              >

                <div className="flex flex-wrap items-center justify-between gap-2">

                  <div className="flex items-center gap-2 font-bold">
                    <CalendarDays
                      size={18}
                      className="text-[#174D3B]"
                    />
                    {day.settlement_date}
                  </div>

                  <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                    day.status === "settled"
                      ? "bg-green-50 text-green-700"
                      : "bg-amber-50 text-amber-700"
                  }`}>
                    {t[day.status]}
                  </span>

                </div>

                {day.status === "reopened" && (
                  <p className="text-xs text-amber-700">
                    {t.previous}
                  </p>
                )}

                {renderTotals(day)}

                {day.status === "settled" && (
                  <details className="rounded-xl border border-[#DDE5DB] bg-[#F7F8F3] p-3">
                    <summary className="cursor-pointer text-sm font-semibold text-[#174D3B]">
                      {t.fundSnapshot}
                    </summary>

                    <div className="mt-3">
                      <FundAccountSnapshot
                        settlement={day}
                      />
                    </div>
                  </details>
                )}

                {day.status === "reopened" &&
                  day.fund_account_snapshot && (
                    <details className="rounded-xl border border-amber-200 bg-amber-50 p-3">
                      <summary className="cursor-pointer text-sm font-semibold text-amber-800">
                        {t.previousSnapshot}
                      </summary>

                      <div className="mt-3">
                        <FundAccountSnapshot
                          settlement={{
                            ...day,
                            status: "settled",
                          }}
                        />
                      </div>
                    </details>
                  )}

                <div className="flex flex-wrap justify-between gap-2 text-xs text-[#68786F]">
                  <span>
                    {t.count}: {day.transaction_count}
                  </span>

                  <span>
                    {t.version}: {day.settlement_version}
                  </span>
                </div>

                <HistoryDayTransactions
                  key={`${bookId}:${day.id}:${day.settlement_version}:${day.status}`}
                  bookId={bookId}
                  settlement={day}
                />

                <Link
                  href={`/account-books/${bookId}?date=${day.settlement_date}`}
                  className="flex items-center justify-end gap-1 text-sm font-semibold text-[#174D3B]"
                >
                  {t.openAccount}
                  <ChevronRight size={16} />
                </Link>

              </article>
            );
          }

          if (tab === "transactions") {
            const entry =
              record as TransactionHistoryRecord;

            return (
              <article
                key={entry.id}
                className="space-y-3 rounded-2xl border border-[#DDE5DB] bg-white p-4"
              >

                <div className="flex items-center gap-2 font-bold">
                  <Pencil
                    size={18}
                    className="text-[#174D3B]"
                  />
                  {t[entry.action]}
                </div>

                <p className="text-xs text-[#68786F]">
                  {formatTime(entry.changed_at)}
                </p>

                <p className="break-all text-xs text-[#68786F]">
                  {t.actor}: {
                    entry.changed_by || t.system
                  }
                </p>

                <div className="grid gap-3 sm:grid-cols-2">

                  <div className="rounded-xl bg-[#F7F8F3] p-3">

                    <p className="mb-3 text-xs font-bold">
                      {t.before}
                    </p>

                    {renderSnapshot(entry.old_data)}

                  </div>

                  <div className="rounded-xl bg-[#EDF2EB] p-3">

                    <p className="mb-3 text-xs font-bold">
                      {t.after}
                    </p>

                    {renderSnapshot(entry.new_data)}

                  </div>

                </div>

              </article>
            );
          }

          const entry =
            record as SettlementHistoryRecord;

          return (
            <article
              key={entry.id}
              className="space-y-3 rounded-2xl border border-[#DDE5DB] bg-white p-4"
            >

              <div className="flex flex-wrap justify-between gap-2">

                <strong>{t[entry.action]}</strong>

                <span className="text-xs text-[#68786F]">
                  {t.version}: {
                    entry.new_data.settlement_version
                  }
                </span>

              </div>

              <p className="text-sm">
                {entry.settlement_date}
              </p>

              <p className="text-xs text-[#68786F]">
                {formatTime(entry.changed_at)}
              </p>

              <p className="break-all text-xs text-[#68786F]">
                {t.actor}: {
                  entry.changed_by || t.system
                }
              </p>

              {entry.action === "reopened" && (
                <p className="whitespace-pre-wrap break-words rounded-xl bg-amber-50 p-3 text-sm text-amber-800">
                  {t.reason}: {
                    entry.new_data.reopen_reason
                  }
                </p>
              )}

              {entry.old_data && (
                <div className="space-y-2">
                  <p className="text-xs font-semibold">
                    {t.before}
                  </p>
                  {renderTotals(entry.old_data)}

                  {entry.old_data.status === "settled" && (
                    <details className="rounded-xl border border-[#DDE5DB] p-3">
                      <summary className="cursor-pointer text-sm font-semibold text-[#174D3B]">
                        {t.fundSnapshot}
                      </summary>

                      <div className="mt-3">
                        <FundAccountSnapshot
                          settlement={entry.old_data}
                        />
                      </div>
                    </details>
                  )}
                </div>
              )}

              <div className="space-y-2">
                <p className="text-xs font-semibold">
                  {t.after}
                </p>
                {renderTotals(entry.new_data)}

                {entry.new_data.status === "settled" && (
                  <details className="rounded-xl border border-[#DDE5DB] p-3">
                    <summary className="cursor-pointer text-sm font-semibold text-[#174D3B]">
                      {t.fundSnapshot}
                    </summary>

                    <div className="mt-3">
                      <FundAccountSnapshot
                        settlement={entry.new_data}
                      />
                    </div>
                  </details>
                )}
              </div>

            </article>
          );
        })}

      </div>

      {loading && (
        <div
          role="status"
          className="flex justify-center py-6"
        >
          <LoaderCircle
            size={26}
            className="animate-spin text-[#174D3B]"
          />
        </div>
      )}

      {hasMore && !loading && (
        <button
          type="button"
          onClick={() => void loadMore()}
          className="min-h-12 w-full rounded-xl border border-[#DDE5DB] bg-white font-semibold text-[#174D3B]"
        >
          {t.more}
        </button>
      )}

    </section>
  );
}