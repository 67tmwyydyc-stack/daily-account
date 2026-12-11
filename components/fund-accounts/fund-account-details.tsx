"use client";

import { useState } from "react";
import {
  ArrowDownLeft,
  ArrowUpRight,
  ArrowLeftRight,
  ReceiptText,
} from "lucide-react";

import { useLanguage } from "@/lib/language";
import type { FundAccount } from "@/lib/fund-accounts/config";
import type { FundAccountTotals } from "@/lib/fund-accounts/totals";
import type { FundAccountTransfer } from "@/lib/fund-accounts/transfers";
import { formatMoney } from "@/lib/transactions/config";

const translations = {
  en: {
    title: "Transaction details",
    all: "All",
    income: "Income",
    expense: "Expenses",
    transfer: "Transfers",
    transferIn: "Transfer in",
    transferOut: "Transfer out",
    from: "From",
    to: "To",
    unknown: "Unavailable account",
    empty: "No transactions found.",
    count: "Records",
    recordedAt: "Recorded at",
  },
  zh: {
    title: "交易明细",
    all: "全部",
    income: "收入",
    expense: "开销",
    transfer: "转账",
    transferIn: "转入",
    transferOut: "转出",
    from: "来自",
    to: "转至",
    unknown: "无法读取账户",
    empty: "暂无交易记录。",
    count: "笔记录",
    recordedAt: "记录时间",
  },
  ms: {
    title: "Butiran transaksi",
    all: "Semua",
    income: "Pendapatan",
    expense: "Perbelanjaan",
    transfer: "Pindahan",
    transferIn: "Pindahan masuk",
    transferOut: "Pindahan keluar",
    from: "Daripada",
    to: "Kepada",
    unknown: "Akaun tidak tersedia",
    empty: "Tiada transaksi dijumpai.",
    count: "Rekod",
    recordedAt: "Masa rekod",
  },
};

type Filter = "all" | "income" | "expense" | "transfer";

interface DetailRow {
  id: string;
  type: Exclude<Filter, "all">;
  title: string;
  notes: string;
  amount: number;
  incoming: boolean;
  createdAt: string;
}

interface Props {
  bookId: string;
  date: string;
  item: FundAccountTotals;
  accounts: FundAccount[];
  transfers: FundAccountTransfer[];
}

export default function FundAccountDetails({
  bookId,
  date,
  item,
  accounts,
  transfers,
}: Props) {
  const { language } = useLanguage();
  const t = translations[language];

  const [filter, setFilter] = useState<Filter>("all");

  const accountNames = new Map(
    accounts.map((account) => [
      account.id,
      account.name,
    ])
  );

  const rows: DetailRow[] = [];

  for (const transaction of item.transactions) {
    if (
      transaction.is_deleted ||
      transaction.book_id !== bookId ||
      transaction.transaction_date !== date ||
      (transaction.fund_account_id ?? null) !== item.accountId
    ) {
      continue;
    }

    rows.push({
      id: `transaction-${transaction.id}`,
      type: transaction.transaction_type,
      title:
        transaction.title.trim() ||
        t[transaction.transaction_type],
      notes: transaction.notes,
      amount: transaction.amount,
      incoming:
        transaction.transaction_type === "income",
      createdAt: transaction.created_at,
    });
  }

  const seenTransfers = new Set<string>();

  if (item.accountId !== null) {
    for (const transfer of transfers) {
      if (
        transfer.is_deleted ||
        transfer.book_id !== bookId ||
        transfer.transfer_date !== date ||
        seenTransfers.has(transfer.id)
      ) {
        continue;
      }

      const incoming =
        transfer.to_account_id === item.accountId;

      const outgoing =
        transfer.from_account_id === item.accountId;

      if (incoming === outgoing) {
        continue;
      }

      seenTransfers.add(transfer.id);

      const otherAccountId = incoming
        ? transfer.from_account_id
        : transfer.to_account_id;

      const otherAccount =
        accountNames.get(otherAccountId) ??
        t.unknown;

      rows.push({
        id: `transfer-${transfer.id}`,
        type: "transfer",
        title: incoming
          ? `${t.transferIn} - ${t.from} ${otherAccount}`
          : `${t.transferOut} - ${t.to} ${otherAccount}`,
        notes: transfer.notes,
        amount: transfer.amount,
        incoming,
        createdAt: transfer.created_at,
      });
    }
  }

  rows.sort(
    (a, b) =>
      Date.parse(b.createdAt) -
        Date.parse(a.createdAt) ||
      a.id.localeCompare(b.id)
  );

  const visibleRows = rows.filter(
    (row) => filter === "all" || row.type === filter
  );

  const filters: Filter[] = [
    "all",
    "income",
    "expense",
    "transfer",
  ];

  const locale =
    language === "zh"
      ? "zh-MY"
      : language === "ms"
        ? "ms-MY"
        : "en-MY";

  return (
    <section className="min-w-0 space-y-4 rounded-xl border border-[#DDE5DB] bg-white p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="flex items-center gap-2 font-bold text-[#174D3B]">
          <ReceiptText size={18} />
          {t.title}
        </h4>

        <span className="text-xs text-[#78877D]">
          {visibleRows.length} {t.count}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {filters.map((value) => (
          <button
            key={value}
            type="button"
            aria-pressed={filter === value}
            onClick={() => setFilter(value)}
            className={`rounded-lg px-2 py-2 text-xs font-semibold transition ${
              filter === value
                ? "bg-[#174D3B] text-white"
                : "bg-[#F1F5EF] text-[#174D3B] hover:bg-[#E5EDE3]"
            }`}
          >
            {t[value]}
          </button>
        ))}
      </div>

      {visibleRows.length === 0 ? (
        <div className="rounded-xl bg-[#F7F8F3] p-6 text-center text-sm text-[#78877D]">
          {t.empty}
        </div>
      ) : (
        <div className="max-h-[420px] divide-y divide-[#E4E9E1] overflow-y-auto">
          {visibleRows.map((row) => {
            const Icon =
              row.type === "transfer"
                ? ArrowLeftRight
                : row.incoming
                  ? ArrowDownLeft
                  : ArrowUpRight;

            const recordedAt = new Date(row.createdAt);

            return (
              <div
                key={row.id}
                className="flex flex-wrap items-start gap-3 py-3"
              >
                <div
                  className={`shrink-0 rounded-xl p-2 ${
                    row.incoming
                      ? "bg-[#E5EDE3] text-[#174D3B]"
                      : "bg-red-50 text-red-600"
                  }`}
                >
                  <Icon size={18} />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="break-words text-sm font-semibold text-[#174D3B]">
                    {row.title}
                  </p>

                  {row.notes && (
                    <p className="mt-1 whitespace-pre-wrap break-words text-xs text-[#78877D]">
                      {row.notes}
                    </p>
                  )}

                  {!Number.isNaN(recordedAt.getTime()) && (
                    <p className="mt-1 text-xs text-[#78877D]">
                      {t.recordedAt}:{" "}
                      {recordedAt.toLocaleString(locale, {
                        timeZone: "Asia/Kuala_Lumpur",
                        day: "2-digit",
                        month: "2-digit",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                  )}
                </div>

                <p
                  className={`ml-auto max-w-full break-all text-right text-sm font-bold tabular-nums ${
                    row.incoming
                      ? "text-[#174D3B]"
                      : "text-red-600"
                  }`}
                >
                  {row.incoming ? "+" : "-"}{" "}
                  {formatMoney(row.amount)}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}