"use client";

import { useEffect, useRef, useState } from "react";

import { useLanguage } from "@/lib/language";

import { getMalaysiaDate } from "@/lib/transactions/config";

import {
  getFinancialReport,
  type ReportTotals,
} from "@/lib/reports/api";

const translations = {
  en: {
    title: "Annual Comparison",
    load: "Load Annual Reports",
    refresh: "Refresh Annual Reports",
    loading: "Loading annual reports",
    year: "Year",
    income: "Income",
    expense: "Expenses",
    net: "Net Amount",
    count: "Transactions",
    open: "View Report",
    error: "Unable to load annual reports. Please retry.",
    current: "Year to date",
    empty: "No transactions",
    notice: "The latest five calendar years are compared. The current year ends today. Older years remain available through custom dates.",
    basis: "Based on current transactions, excluding internal transfers. Net amount is not accounting profit.",
  },
  zh: {
    title: "跨年度财务比较",
    load: "加载年度报表",
    refresh: "刷新年度报表",
    loading: "正在加载年度报表",
    year: "年份",
    income: "收入",
    expense: "开销",
    net: "收支净额",
    count: "交易数量",
    open: "查看年度报表",
    error: "无法加载年度报表，请重试。",
    current: "截至今日",
    empty: "没有交易记录",
    notice: "比较最近五个日历年度。今年统计至今日，更早的年度仍可通过自定义日期查询。",
    basis: "根据当前交易记录统计，不包含内部转账。收支净额不等同于会计净利润。",
  },
  ms: {
    title: "Perbandingan Tahunan",
    load: "Muat Laporan Tahunan",
    refresh: "Muat Semula Laporan",
    loading: "Memuatkan laporan tahunan",
    year: "Tahun",
    income: "Pendapatan",
    expense: "Perbelanjaan",
    net: "Jumlah Bersih",
    count: "Bilangan Transaksi",
    open: "Lihat Laporan",
    error: "Gagal memuatkan laporan. Sila cuba lagi.",
    current: "Sehingga hari ini",
    empty: "Tiada transaksi",
    notice: "Perbandingan lima tahun kalendar terkini. Tahun semasa sehingga hari ini. Tahun terdahulu boleh dipilih melalui tarikh pilihan.",
    basis: "Berdasarkan transaksi semasa tanpa pindahan dalaman. Jumlah bersih bukan keuntungan perakaunan.",
  },
};

type AnnualRow = ReportTotals & {
  year: number;
  startDate: string;
  endDate: string;
};

type Props = {
  bookId: string;
  currency: string;
  onSelectYear: (
    startDate: string,
    endDate: string
  ) => void;
};

export default function AnnualComparison({
  bookId,
  currency,
  onSelectYear,
}: Props) {
  const { language } = useLanguage();
  const t = translations[language];

  const [rows, setRows] = useState<AnnualRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const [progress, setProgress] = useState(0);

  const requestId = useRef(0);
  const busy = useRef(false);

  useEffect(() => {
    return () => {
      requestId.current += 1;
      busy.current = false;
    };
  }, []);

  function money(value: number) {
    return new Intl.NumberFormat(
      language === "zh"
        ? "zh-MY"
        : language === "ms"
          ? "ms-MY"
          : "en-MY",
      {
        style: "currency",
        currency: /^[A-Z]{3}$/.test(currency)
          ? currency
          : "MYR",
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }
    ).format(value);
  }

  async function loadReports() {
    if (busy.current) return;

    busy.current = true;

    const id = ++requestId.current;

    setLoading(true);
    setFailed(false);
    setProgress(0);
    setRows([]);

    try {
      const today = getMalaysiaDate();
      const currentYear = Number(today.slice(0, 4));

      const results: AnnualRow[] = [];

      for (
        let year = currentYear;
        year >= currentYear - 4;
        year--
      ) {
        if (id !== requestId.current) return;

        const startDate = `${year}-01-01`;

        const endDate =
          year === currentYear
            ? today
            : `${year}-12-31`;

        const report = await getFinancialReport(
          bookId,
          startDate,
          endDate
        );

        if (id !== requestId.current) return;

        results.push({
          year,
          startDate,
          endDate,
          ...report.totals,
        });

        setProgress(results.length);
      }

      if (id === requestId.current) {
        setRows(results);
      }
    } catch {
      if (id === requestId.current) {
        setFailed(true);
        setRows([]);
      }
    } finally {
      if (id === requestId.current) {
        busy.current = false;
        setLoading(false);
      }
    }
  }

  const maximum = Math.max(
    1,
    ...rows.flatMap(
      (row) => [row.income, row.expense]
    )
  );

  return (
    <section className="rounded-2xl border border-[#DDE5DB] bg-white p-4 sm:p-6">

      <h2 className="font-bold">
        {t.title}
      </h2>

      <p className="mt-2 text-xs leading-5 text-[#68786F]">
        {t.notice}
      </p>

      <button
        type="button"
        disabled={loading}
        onClick={() => void loadReports()}
        className="mt-4 min-h-11 rounded-xl bg-[#174D3B] px-4 py-3 text-sm font-semibold text-white disabled:opacity-50"
      >
        {rows.length > 0 ? t.refresh : t.load}
      </button>

      {loading && (
        <div role="status" className="mt-4">

          <p className="text-sm text-[#68786F]">
            {t.loading} ({progress}/5)
          </p>

          <div className="mt-2 h-2 overflow-hidden rounded-full bg-[#EDF2EB]">

            <div
              className="h-full rounded-full bg-[#174D3B] transition-all"
              style={{
                width: `${progress / 5 * 100}%`,
              }}
            />

          </div>
        </div>
      )}

      {failed && (
        <p
          role="alert"
          className="mt-4 text-sm text-red-600"
        >
          {t.error}
        </p>
      )}

      {rows.length > 0 && (
        <div className="mt-5 space-y-4">

          {rows.map((row) => (
            <article
              key={row.year}
              className="rounded-xl border border-[#DDE5DB] p-4"
            >

              <div className="flex flex-wrap items-center justify-between gap-3">

                <div>
                  <h3 className="text-lg font-bold">
                    {row.year}
                  </h3>

                  <p className="text-xs text-[#68786F]">
                    {row.startDate} - {row.endDate}
                  </p>

                  {row.year === Number(
                    getMalaysiaDate().slice(0, 4)
                  ) && (
                    <p className="mt-1 text-xs text-[#68786F]">
                      {t.current}
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() =>
                    onSelectYear(
                      row.startDate,
                      row.endDate
                    )
                  }
                  className="rounded-lg bg-[#EDF2EB] px-3 py-2 text-xs font-semibold text-[#174D3B]"
                >
                  {t.open}
                </button>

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

              <div className="mt-4 space-y-2">

                <div className="h-2 overflow-hidden rounded-full bg-[#EDF2EB]">
                  <div
                    className="h-full rounded-full bg-green-600"
                    style={{
                      width: `${row.income / maximum * 100}%`,
                    }}
                  />
                </div>

                <div className="h-2 overflow-hidden rounded-full bg-[#EDF2EB]">
                  <div
                    className="h-full rounded-full bg-red-500"
                    style={{
                      width: `${row.expense / maximum * 100}%`,
                    }}
                  />
                </div>

              </div>

              <p className="mt-3 text-xs text-[#68786F]">
                {t.count}: {row.count}
              </p>

              {row.count === 0 && (
                <p className="mt-1 text-xs text-[#68786F]">
                  {t.empty}
                </p>
              )}

            </article>
          ))}

        </div>
      )}

      <p className="mt-4 text-xs leading-5 text-[#68786F]">
        {t.basis}
      </p>

    </section>
  );
}