"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import {
  ArrowLeft,
  ChartNoAxesCombined,
  LoaderCircle,
  RefreshCw,
} from "lucide-react";

import LanguageSwitcher from "@/components/language-switcher";
import AnnualComparison from "@/components/reports/annual-comparison";

import { useLanguage } from "@/lib/language";

import {
  getMalaysiaDate,
  isValidTransactionDate,
} from "@/lib/transactions/config";

import {
  getFinancialReport,
  type FinancialReport,
  type ReportCategory,
} from "@/lib/reports/api";

import { getFundAccounts } from "@/lib/fund-accounts/api";

import type { FundAccount } from "@/lib/fund-accounts/config";

const translations = {
  en: {
    title: "Financial Reports",
    back: "Back to Account",
    today: "Today",
    yesterday: "Yesterday",
    week: "This Week",
    lastWeek: "Last Week",
    month: "This Month",
    lastMonth: "Last Month",
    year: "This Year",
    lastYear: "Last Year",
    custom: "Custom Range",
    from: "Start Date",
    to: "End Date",
    apply: "Generate Report",
    refresh: "Refresh",
    income: "Total Income",
    expense: "Total Expenses",
    net: "Net Income & Expenses",
    margin: "Net Ratio",
    count: "Transactions",
    status: "Settlement Status",
    settled: "Settled",
    reopened: "Reopened",
    unsettled: "Unsettled",
    days: "days",
    trend: "Income & Expense Trend",
    incomeCategories: "Income Categories",
    expenseCategories: "Expense Categories",
    accounts: "Fund Account Statistics",
    account: "Account",
    archived: "Archived",
    temporary: "Temporary",
    unknown: "Unknown Account",
    unclassified: "Unclassified",
    empty: "No records in this period.",
    loading: "Generating report...",
    error: "Unable to generate report.",
    invalid: "Choose a valid date range of up to 366 days, ending no later than today.",
    notice: "Based on current saved transactions. Internal transfers are excluded. Net income and expenses are not accounting profit.",
    accountNotice: "Current account names are used. These figures are not account balances.",
    statusNotice: "Dates without a settlement are counted as unsettled, including dates without transactions.",
    export: "Report Export",
    coming: "Excel / CSV export will be added next.",
    annual: "Multi-year Comparison",
    annualNotice: "Multi-year summaries will be added separately. Older records remain available through date selection.",
    daily: "Daily",
    weekly: "Weekly",
    monthly: "Monthly",
    period: "Report Period",
  },
  zh: {
    title: "财务报表",
    back: "返回账本",
    today: "今日",
    yesterday: "昨日",
    week: "本周",
    lastWeek: "上周",
    month: "本月",
    lastMonth: "上月",
    year: "今年",
    lastYear: "去年",
    custom: "自定义日期",
    from: "开始日期",
    to: "结束日期",
    apply: "生成报表",
    refresh: "刷新",
    income: "总收入",
    expense: "总开销",
    net: "收支净额",
    margin: "收支净额率",
    count: "交易数量",
    status: "账目结算状态",
    settled: "已结算",
    reopened: "重新开启",
    unsettled: "未结算",
    days: "天",
    trend: "营业收支趋势",
    incomeCategories: "收入分类统计",
    expenseCategories: "开销分类统计",
    accounts: "资金账户统计",
    account: "资金账户",
    archived: "已归档",
    temporary: "临时账户",
    unknown: "未知账户",
    unclassified: "未分类",
    empty: "此期间没有记录。",
    loading: "正在生成财务报表...",
    error: "无法生成财务报表。",
    invalid: "请选择有效日期，最多366天，结束日期不得超过今天。",
    notice: "根据目前保存的交易统计，不包含内部资金转账。收支净额不等同于会计净利润。",
    accountNotice: "使用目前的资金账户名称，统计金额不代表实际账户余额。",
    statusNotice: "没有结算记录的日期均计为未结算，包括没有交易的日期。",
    export: "报表导出",
    coming: "下一阶段加入 Excel / CSV 导出。",
    annual: "跨年度比较",
    annualNotice: "跨年度汇总将独立开发，旧账目仍可通过日期选择查询。",
    daily: "每日",
    weekly: "每周",
    monthly: "每月",
    period: "报表期间",
  },
  ms: {
    title: "Laporan Kewangan",
    back: "Kembali ke Akaun",
    today: "Hari Ini",
    yesterday: "Semalam",
    week: "Minggu Ini",
    lastWeek: "Minggu Lepas",
    month: "Bulan Ini",
    lastMonth: "Bulan Lepas",
    year: "Tahun Ini",
    lastYear: "Tahun Lepas",
    custom: "Tarikh Pilihan",
    from: "Tarikh Mula",
    to: "Tarikh Akhir",
    apply: "Jana Laporan",
    refresh: "Muat Semula",
    income: "Jumlah Pendapatan",
    expense: "Jumlah Perbelanjaan",
    net: "Pendapatan Tolak Perbelanjaan",
    margin: "Nisbah Bersih",
    count: "Bilangan Transaksi",
    status: "Status Penutupan",
    settled: "Ditutup",
    reopened: "Dibuka Semula",
    unsettled: "Belum Ditutup",
    days: "hari",
    trend: "Trend Pendapatan dan Perbelanjaan",
    incomeCategories: "Kategori Pendapatan",
    expenseCategories: "Kategori Perbelanjaan",
    accounts: "Statistik Akaun Dana",
    account: "Akaun",
    archived: "Diarkibkan",
    temporary: "Sementara",
    unknown: "Akaun Tidak Diketahui",
    unclassified: "Belum Dikategorikan",
    empty: "Tiada rekod dalam tempoh ini.",
    loading: "Menjana laporan...",
    error: "Gagal menjana laporan.",
    invalid: "Pilih julat sah sehingga 366 hari dan tidak melebihi hari ini.",
    notice: "Berdasarkan transaksi semasa. Pindahan dalaman tidak termasuk. Jumlah bersih bukan keuntungan perakaunan.",
    accountNotice: "Nama akaun semasa digunakan. Jumlah ini bukan baki akaun.",
    statusNotice: "Tarikh tanpa penutupan dikira belum ditutup, termasuk tarikh tanpa transaksi.",
    export: "Eksport Laporan",
    coming: "Eksport Excel / CSV akan ditambah seterusnya.",
    annual: "Perbandingan Tahunan",
    annualNotice: "Ringkasan berbilang tahun akan ditambah secara berasingan. Rekod lama boleh dipilih melalui tarikh.",
    daily: "Harian",
    weekly: "Mingguan",
    monthly: "Bulanan",
    period: "Tempoh Laporan",
  },
};

type Preset =
  | "today"
  | "yesterday"
  | "week"
  | "lastWeek"
  | "month"
  | "lastMonth"
  | "year"
  | "lastYear"
  | "custom";

type Range = {
  startDate: string;
  endDate: string;
};

type Props = {
  bookId: string;
  bookName: string;
  currency: string;
};

const presets: Preset[] = [
  "today",
  "yesterday",
  "week",
  "lastWeek",
  "month",
  "lastMonth",
  "year",
  "lastYear",
  "custom",
];

function dateString(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function shiftDate(date: string, days: number): string {
  const value = new Date(`${date}T00:00:00Z`);

  value.setUTCDate(value.getUTCDate() + days);

  return dateString(value);
}

function monday(date: string): string {
  const value = new Date(`${date}T00:00:00Z`);

  return shiftDate(
    date,
    -((value.getUTCDay() + 6) % 7)
  );
}

function getRange(preset: Preset): Range {
  const today = getMalaysiaDate();

  const monthStart = `${today.slice(0, 7)}-01`;
  const yearStart = `${today.slice(0, 4)}-01-01`;

  switch (preset) {
    case "today":
      return { startDate: today, endDate: today };

    case "yesterday": {
      const date = shiftDate(today, -1);
      return { startDate: date, endDate: date };
    }

    case "week":
      return {
        startDate: monday(today),
        endDate: today,
      };

    case "lastWeek":
      return {
        startDate: shiftDate(monday(today), -7),
        endDate: shiftDate(monday(today), -1),
      };

    case "lastMonth": {
      const lastDay = shiftDate(monthStart, -1);

      return {
        startDate: `${lastDay.slice(0, 7)}-01`,
        endDate: lastDay,
      };
    }

    case "year":
      return {
        startDate: yearStart,
        endDate: today,
      };

    case "lastYear": {
      const year = Number(today.slice(0, 4)) - 1;

      return {
        startDate: `${year}-01-01`,
        endDate: `${year}-12-31`,
      };
    }

    default:
      return {
        startDate: monthStart,
        endDate: today,
      };
  }
}

function validRange(range: Range): boolean {
  if (
    !isValidTransactionDate(range.startDate) ||
    !isValidTransactionDate(range.endDate) ||
    range.startDate > range.endDate ||
    range.endDate > getMalaysiaDate()
  ) {
    return false;
  }

  const days =
    (
      Date.parse(`${range.endDate}T00:00:00Z`) -
      Date.parse(`${range.startDate}T00:00:00Z`)
    ) / 86400000 + 1;

  return (
    Number.isSafeInteger(days) &&
    days >= 1 &&
    days <= 366
  );
}

const panel =
  "rounded-2xl border border-[#DDE5DB] bg-white p-4 sm:p-6";

export default function ReportsClient({
  bookId,
  bookName,
  currency,
}: Props) {
  const { language } = useLanguage();
  const t = translations[language];

  const [preset, setPreset] =
    useState<Preset>("month");

  const [range, setRange] =
    useState<Range>(() => getRange("month"));

  const [applied, setApplied] =
    useState<Range>(() => getRange("month"));

  const [report, setReport] =
    useState<FinancialReport | null>(null);

  const [accounts, setAccounts] =
    useState<FundAccount[]>([]);

  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [invalid, setInvalid] = useState(false);
  const [reload, setReload] = useState(0);

  const [grouping, setGrouping] =
    useState<"daily" | "weekly" | "monthly">("daily");

  useEffect(() => {
    let active = true;

    async function load() {
      setLoading(true);
      setFailed(false);
      setReport(null);

      try {
        const [result, fundAccounts] =
          await Promise.all([
            getFinancialReport(
              bookId,
              applied.startDate,
              applied.endDate
            ),
            getFundAccounts(bookId),
          ]);

        if (!active) return;

        setReport(result);
        setAccounts(fundAccounts);

        setGrouping(
          result.days.length > 93
            ? "monthly"
            : result.days.length > 31
              ? "weekly"
              : "daily"
        );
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
  }, [
    bookId,
    applied.startDate,
    applied.endDate,
    reload,
  ]);

  function money(amount: number): string {
    const code =
      /^[A-Z]{3}$/.test(currency)
        ? currency
        : "MYR";

    return new Intl.NumberFormat(
      language === "zh"
        ? "zh-MY"
        : language === "ms"
          ? "ms-MY"
          : "en-MY",
      {
        style: "currency",
        currency: code,
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }
    ).format(amount);
  }

  function applyRange(next: Range) {
    if (!validRange(next)) {
      setInvalid(true);
      return;
    }

    setInvalid(false);
    setLoading(true);
    setApplied({ ...next });
    setReload((value) => value + 1);
  }

  function selectPreset(next: Preset) {
    setPreset(next);
    setInvalid(false);

    if (next === "custom") return;

    const dates = getRange(next);

    setRange(dates);
    applyRange(dates);
  }

  function renderCategories(
    title: string,
    rows: ReportCategory[],
    total: number,
    color: string
  ) {
    return (
      <section className={panel}>
        <h2 className="mb-4 font-bold">{title}</h2>

        {rows.length === 0 ? (
          <p className="text-sm text-[#68786F]">
            {t.empty}
          </p>
        ) : (
          <div className="space-y-4">
            {rows.map((row) => {
              const percent =
                total > 0
                  ? (row.amount / total) * 100
                  : 0;

              return (
                <div key={row.name}>
                  <div className="mb-2 flex flex-wrap justify-between gap-2 text-sm">
                    <span className="break-all font-medium">
                      {row.name || t.unclassified}
                    </span>

                    <span className="tabular-nums">
                      {money(row.amount)}
                      {" · "}
                      {percent.toFixed(1)}%
                    </span>
                  </div>

                  <div className="h-2 overflow-hidden rounded-full bg-[#EDF2EB]">
                    <div
                      className={`h-full rounded-full ${color}`}
                      style={{
                        width: `${Math.min(100, percent)}%`,
                      }}
                    />
                  </div>

                  <p className="mt-1 text-xs text-[#68786F]">
                    {t.count}: {row.count}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </section>
    );
  }

  const trendMap = new Map<
    string,
    { label: string; income: number; expense: number }
  >();

  for (const day of report?.days ?? []) {
    const label =
      grouping === "monthly"
        ? day.date.slice(0, 7)
        : grouping === "weekly"
          ? monday(day.date)
          : day.date;

    const item = trendMap.get(label) ?? {
      label,
      income: 0,
      expense: 0,
    };

    item.income += Math.round(day.income * 100);
    item.expense += Math.round(day.expense * 100);

    trendMap.set(label, item);
  }

  const trend = Array.from(trendMap.values());

  const maximum = Math.max(
    1,
    ...trend.flatMap(
      (row) => [row.income, row.expense]
    )
  );

  const chartWidth = Math.max(640, trend.length * 36);
  const chartHeight = 250;
  const chartTop = 20;
  const chartBottom = 210;
  const slot = (chartWidth - 40) / Math.max(1, trend.length);
  const barWidth = Math.min(16, slot * 0.32);

  return (
    <main className="min-h-screen bg-[#F7F8F3] text-[#20382C]">

      <header className="border-b border-[#DDE5DB] bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <Link
            href={`/account-books/${bookId}`}
            className="flex items-center gap-2 text-sm font-semibold text-[#174D3B]"
          >
            <ArrowLeft size={18} />
            {t.back}
          </Link>

          <LanguageSwitcher />
        </div>
      </header>

      <div className="mx-auto max-w-6xl space-y-5 px-4 py-6 sm:px-6">

        <div className="flex items-center gap-3">
          <div className="rounded-2xl bg-[#E2EDE4] p-3 text-[#174D3B]">
            <ChartNoAxesCombined size={28} />
          </div>

          <div className="min-w-0">
            <h1 className="text-xl font-bold sm:text-2xl">
              {t.title}
            </h1>

            <p className="break-words text-sm text-[#68786F]">
              {bookName}
            </p>
          </div>
        </div>

        <section className={panel}>

          <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
            {presets.map((item) => (
              <button
                key={item}
                type="button"
                aria-pressed={preset === item}
                onClick={() => selectPreset(item)}
                className={`min-h-11 rounded-xl px-2 py-2 text-xs font-semibold sm:text-sm ${
                  preset === item
                    ? "bg-[#174D3B] text-white"
                    : "border border-[#DDE5DB] bg-white text-[#174D3B]"
                }`}
              >
                {t[item]}
              </button>
            ))}
          </div>

          {preset === "custom" && (
            <div className="mt-4 grid gap-3 sm:grid-cols-2">

              <label className="space-y-1 text-sm">
                <span>{t.from}</span>

                <input
                  type="date"
                  value={range.startDate}
                  max={getMalaysiaDate()}
                  onChange={(event) =>
                    setRange({
                      ...range,
                      startDate: event.target.value,
                    })
                  }
                  className="block min-h-11 w-full rounded-xl border border-[#DDE5DB] p-3"
                />
              </label>

              <label className="space-y-1 text-sm">
                <span>{t.to}</span>

                <input
                  type="date"
                  value={range.endDate}
                  min={range.startDate}
                  max={getMalaysiaDate()}
                  onChange={(event) =>
                    setRange({
                      ...range,
                      endDate: event.target.value,
                    })
                  }
                  className="block min-h-11 w-full rounded-xl border border-[#DDE5DB] p-3"
                />
              </label>

              <button
                type="button"
                onClick={() => applyRange(range)}
                className="min-h-11 rounded-xl bg-[#174D3B] px-4 py-3 text-sm font-semibold text-white sm:col-span-2"
              >
                {t.apply}
              </button>
            </div>
          )}

          {invalid && (
            <p role="alert" className="mt-3 text-sm text-red-600">
              {t.invalid}
            </p>
          )}

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">

            <p className="text-xs text-[#68786F]">
              {t.period}: {applied.startDate} — {applied.endDate}
            </p>

            <button
              type="button"
              disabled={loading}
              onClick={() => applyRange(applied)}
              className="flex items-center gap-2 text-sm font-semibold text-[#174D3B] disabled:opacity-40"
            >
              <RefreshCw size={16} />
              {t.refresh}
            </button>
          </div>

        </section>

        {loading ? (
          <div
            role="status"
            className="flex items-center justify-center gap-3 py-16 text-[#68786F]"
          >
            <LoaderCircle className="animate-spin" size={24} />
            {t.loading}
          </div>
        ) : failed || !report ? (
          <section role="alert" className={panel}>
            <p className="text-sm text-red-600">{t.error}</p>

            <button
              type="button"
              onClick={() => applyRange(applied)}
              className="mt-3 text-sm font-bold text-[#174D3B]"
            >
              {t.refresh}
            </button>
          </section>
        ) : (
          <>

            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">

              {[
                {
                  label: t.income,
                  value: money(report.totals.income),
                  color: "text-green-700",
                },
                {
                  label: t.expense,
                  value: money(report.totals.expense),
                  color: "text-red-600",
                },
                {
                  label: t.net,
                  value: money(report.totals.net),
                  color:
                    report.totals.net < 0
                      ? "text-red-600"
                      : "text-[#174D3B]",
                },
                {
                  label: t.margin,
                  value:
                    report.totals.income > 0
                      ? `${(
                          report.totals.net /
                          report.totals.income *
                          100
                        ).toFixed(1)}%`
                      : "—",
                  color: "text-[#174D3B]",
                },
              ].map((item) => (
                <div key={item.label} className={panel}>
                  <p className="text-xs text-[#68786F]">
                    {item.label}
                  </p>

                  <p className={`mt-2 break-all text-lg font-bold tabular-nums sm:text-2xl ${item.color}`}>
                    {item.value}
                  </p>
                </div>
              ))}

            </div>

            <section className={panel}>

              <div className="mb-4 flex flex-wrap justify-between gap-2">
                <h2 className="font-bold">{t.status}</h2>

                <span className="text-sm text-[#68786F]">
                  {t.count}: {report.totals.count}
                </span>
              </div>

              <div className="flex h-3 overflow-hidden rounded-full bg-[#EDF2EB]">

                {[
                  {
                    count: report.settledDays,
                    color: "bg-green-600",
                  },
                  {
                    count: report.reopenedDays,
                    color: "bg-amber-500",
                  },
                  {
                    count: report.unsettledDays,
                    color: "bg-gray-400",
                  },
                ].map((item) => (
                  <div
                    key={item.color}
                    className={item.color}
                    style={{
                      width: `${item.count / Math.max(1, report.days.length) * 100}%`,
                    }}
                  />
                ))}

              </div>

              <div className="mt-4 grid grid-cols-3 gap-2 text-center">

                <div>
                  <p className="text-xs text-[#68786F]">
                    {t.settled}
                  </p>
                  <p className="mt-1 font-bold text-green-700">
                    {report.settledDays} {t.days}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-[#68786F]">
                    {t.reopened}
                  </p>
                  <p className="mt-1 font-bold text-amber-700">
                    {report.reopenedDays} {t.days}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-[#68786F]">
                    {t.unsettled}
                  </p>
                  <p className="mt-1 font-bold text-gray-600">
                    {report.unsettledDays} {t.days}
                  </p>
                </div>

              </div>

              <p className="mt-4 text-xs leading-5 text-[#68786F]">
                {t.statusNotice}
              </p>

            </section>

            <section className={panel}>

              <h2 className="font-bold">{t.trend}</h2>

              <div className="my-4 flex flex-wrap gap-2">

                {(["daily", "weekly", "monthly"] as const).map(
                  (item) => (
                    <button
                      key={item}
                      type="button"
                      aria-pressed={grouping === item}
                      onClick={() => setGrouping(item)}
                      className={`rounded-lg px-3 py-2 text-xs font-semibold ${
                        grouping === item
                          ? "bg-[#174D3B] text-white"
                          : "bg-[#EDF2EB] text-[#174D3B]"
                      }`}
                    >
                      {t[item]}
                    </button>
                  )
                )}

              </div>

              <div className="mb-3 flex flex-wrap gap-4 text-xs">
                <span className="text-green-700">
                  ● {t.income}
                </span>

                <span className="text-red-600">
                  ● {t.expense}
                </span>
              </div>

              <div className="overflow-x-auto">

                <svg
                  role="img"
                  aria-label={t.trend}
                  width={chartWidth}
                  height={chartHeight}
                  viewBox={`0 0 ${chartWidth} ${chartHeight}`}
                  className="min-w-full"
                >

                  {[0, 1, 2, 3, 4].map((index) => {
                    const y =
                      chartTop +
                      (chartBottom - chartTop) *
                      index / 4;

                    return (
                      <line
                        key={index}
                        x1={20}
                        x2={chartWidth - 20}
                        y1={y}
                        y2={y}
                        stroke="#DDE5DB"
                        strokeDasharray="4 4"
                      />
                    );
                  })}

                  {trend.map((item, index) => {
                    const x = 20 + slot * index + slot / 2;

                    const incomeHeight =
                      item.income / maximum *
                      (chartBottom - chartTop);

                    const expenseHeight =
                      item.expense / maximum *
                      (chartBottom - chartTop);

                    return (
                      <g key={item.label}>

                        <title>
                          {item.label}
                          {" | "}
                          {t.income}: {money(item.income / 100)}
                          {" | "}
                          {t.expense}: {money(item.expense / 100)}
                        </title>

                        <rect
                          x={x - barWidth - 1}
                          y={chartBottom - incomeHeight}
                          width={barWidth}
                          height={incomeHeight}
                          rx={2}
                          fill="#39865D"
                        />

                        <rect
                          x={x + 1}
                          y={chartBottom - expenseHeight}
                          width={barWidth}
                          height={expenseHeight}
                          rx={2}
                          fill="#D56A6A"
                        />

                        <text
                          x={x}
                          y={230}
                          textAnchor="middle"
                          fontSize={10}
                          fill="#68786F"
                        >
                          {item.label.slice(5)}
                        </text>

                      </g>
                    );
                  })}

                </svg>

              </div>

              <details className="mt-3 text-sm">

                <summary className="cursor-pointer font-semibold text-[#174D3B]">
                  {t.period}
                </summary>

                <div className="mt-3 space-y-2">

                  {trend.map((item) => (
                    <div
                      key={item.label}
                      className="flex flex-wrap justify-between gap-2 border-b border-[#EDF2EB] pb-2 text-xs"
                    >
                      <span>{item.label}</span>

                      <span className="text-green-700">
                        +{money(item.income / 100)}
                      </span>

                      <span className="text-red-600">
                        -{money(item.expense / 100)}
                      </span>
                    </div>
                  ))}

                </div>

              </details>

            </section>

            <div className="grid gap-4 lg:grid-cols-2">

              {renderCategories(
                t.incomeCategories,
                report.incomeCategories,
                report.totals.income,
                "bg-green-600"
              )}

              {renderCategories(
                t.expenseCategories,
                report.expenseCategories,
                report.totals.expense,
                "bg-red-500"
              )}

            </div>

            <section className={panel}>

              <h2 className="mb-4 font-bold">
                {t.accounts}
              </h2>

              {report.fundAccounts.length === 0 ? (
                <p className="text-sm text-[#68786F]">
                  {t.empty}
                </p>
              ) : (
                <div className="space-y-3">

                  {report.fundAccounts.map((row) => {
                    const account = accounts.find(
                      (item) => item.id === row.accountId
                    );

                    const name =
                      row.accountId === null
                        ? t.unclassified
                        : account?.name || t.unknown;

                    return (
                      <article
                        key={row.accountId ?? "unclassified"}
                        className="rounded-xl border border-[#DDE5DB] p-4"
                      >

                        <div className="flex flex-wrap items-center gap-2">

                          <h3 className="break-all font-bold">
                            {name}
                          </h3>

                          {account?.is_archived && (
                            <span className="rounded-full bg-gray-100 px-2 py-1 text-xs text-gray-600">
                              {t.archived}
                            </span>
                          )}

                          {account?.account_scope === "temporary" && (
                            <span className="text-xs text-[#68786F]">
                              {t.temporary}
                              {" · "}
                              {account.active_date}
                            </span>
                          )}

                        </div>

                        <div className="mt-4 grid grid-cols-3 gap-2">

                          <div>
                            <p className="text-xs text-[#68786F]">
                              {t.income}
                            </p>
                            <p className="mt-1 break-all text-sm font-bold text-green-700">
                              {money(row.income)}
                            </p>
                          </div>

                          <div>
                            <p className="text-xs text-[#68786F]">
                              {t.expense}
                            </p>
                            <p className="mt-1 break-all text-sm font-bold text-red-600">
                              {money(row.expense)}
                            </p>
                          </div>

                          <div>
                            <p className="text-xs text-[#68786F]">
                              {t.net}
                            </p>
                            <p className={`mt-1 break-all text-sm font-bold ${
                              row.net < 0
                                ? "text-red-600"
                                : "text-[#174D3B]"
                            }`}>
                              {money(row.net)}
                            </p>
                          </div>

                        </div>

                        <p className="mt-3 text-xs text-[#68786F]">
                          {t.count}: {row.count}
                        </p>

                      </article>
                    );
                  })}

                </div>
              )}

              <p className="mt-4 text-xs leading-5 text-[#68786F]">
                {t.accountNotice}
              </p>

            </section>

            <AnnualComparison
              key={bookId}
              bookId={bookId}
              currency={currency}
              onSelectYear={(startDate, endDate) => {
                const next = { startDate, endDate };

                setPreset("custom");
                setRange(next);
                applyRange(next);

                window.scrollTo({
                  top: 0,
                  behavior: "smooth",
                });
              }}
            />

            

            <p className="text-xs leading-5 text-[#68786F]">
              {t.notice}
            </p>

          </>
        )}

      </div>
    </main>
  );
}