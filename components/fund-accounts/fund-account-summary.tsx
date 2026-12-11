"use client";

import { useState } from "react";
import FundAccountDetails from "./fund-account-details";

import {
  Wallet,
  Banknote,
  Smartphone,
  CreditCard,
  Landmark,
  QrCode,
  Coins,
  Plus,
  Minus,
  Clock,
  Archive,
  CircleHelp,
  AlertCircle,
} from "lucide-react";

import { useLanguage } from "@/lib/language";

import {
  type FundAccount,
  type FundAccountType,
} from "@/lib/fund-accounts/config";

import {
  calculateFundAccountTotals,
} from "@/lib/fund-accounts/totals";

import {
  type AccountTransaction,
  formatMoney,
} from "@/lib/transactions/config";

import CreateFundAccount from "./create-fund-account";
import FundAccountManager from "./fund-account-manager";

import type {
  FundAccountTransfer,
} from "@/lib/fund-accounts/transfers";

const translations = {
  en: {
    title: "Fund Accounts",
    description: "Track income and expenses separately for each account.",
    income: "Income",
    expense: "Expenses",
    net: "Net amount",
    transferIn: "Transfer in",
    transferOut: "Transfer out",
    cashFlow: "Daily net cash flow",
    addIncome: "Income",
    addExpense: "Expense",
    temporary: "Temporary",
    permanent: "Permanent",
    archived: "Archived",
    unclassified: "Unclassified",
    missing: "Unavailable account",
    empty: "Create your first fund account to get started.",
    loading: "Loading fund accounts...",
    failed: "Unable to load fund accounts.",
    calculationFailed: "Unable to calculate account totals.",
    transactions: "Transactions",
    help: "Net cash flow includes income, expenses and internal transfers. It is not your actual account balance.",
    locked: "This date has been settled.",
  },

  zh: {
    title: "资金账户",
    description: "独立记录每个账户的收入与开销。",
    income: "收入",
    expense: "开销",
    net: "收支净额",
    transferIn: "内部转入",
    transferOut: "内部转出",
    cashFlow: "今日资金净流动",
    addIncome: "收入",
    addExpense: "开销",
    temporary: "临时账户",
    permanent: "长期账户",
    archived: "已停用",
    unclassified: "未分类账户",
    missing: "无法读取账户",
    empty: "新增你的第一个资金账户，开始独立记账。",
    loading: "正在读取资金账户...",
    failed: "无法读取资金账户。",
    calculationFailed: "无法计算资金账户金额。",
    transactions: "交易笔数",
    help: "资金净流动包含每日收入、开销及内部转账，并非实际账户余额。",
    locked: "该日期已经结算。",
  },

  ms: {
    title: "Akaun Dana",
    description: "Rekod pendapatan dan perbelanjaan setiap akaun secara berasingan.",
    income: "Pendapatan",
    expense: "Perbelanjaan",
    net: "Jumlah bersih",
    transferIn: "Pindahan masuk",
    transferOut: "Pindahan keluar",
    cashFlow: "Aliran tunai bersih harian",
    addIncome: "Pendapatan",
    addExpense: "Belanja",
    temporary: "Sementara",
    permanent: "Kekal",
    archived: "Diarkibkan",
    unclassified: "Belum dikategorikan",
    missing: "Akaun tidak tersedia",
    empty: "Cipta akaun dana pertama anda.",
    loading: "Memuatkan akaun dana...",
    failed: "Gagal memuatkan akaun dana.",
    calculationFailed: "Gagal mengira jumlah akaun.",
    transactions: "Transaksi",
    help: "Aliran tunai bersih merangkumi pendapatan, perbelanjaan dan pindahan dalaman, bukan baki akaun sebenar.",
    locked: "Tarikh ini telah ditutup.",
  },
};

function FundIcon({
  type,
}: {
  type?: FundAccountType;
}) {
  const props = {
    size: 22,
    className: "shrink-0",
  };

  switch (type) {
    case "cash":
      return <Banknote {...props} />;

    case "tng":
      return <Smartphone {...props} />;

    case "card":
      return <CreditCard {...props} />;

    case "duitnow":
      return <QrCode {...props} />;

    case "petty_cash":
      return <Coins {...props} />;

    case "custom":
    case "grabpay":
    case "boost":
    case "shopeepay":
    case undefined:
      return <Wallet {...props} />;

    default:
      return <Landmark {...props} />;
  }
}

interface Props {
  bookId: string;
  date: string;
  accounts: FundAccount[];
  transactions: AccountTransaction[];
  transfers: FundAccountTransfer[];
  loading?: boolean;
  loadFailed?: boolean;
  disabled?: boolean;
  isSettled?: boolean;
  onAccountChanged: (
    account: FundAccount
  ) => void;
  onAddTransaction: (
    type: "income" | "expense",
    accountId: string
  ) => void;
}

export default function FundAccountSummary({
  bookId,
  date,
  accounts,
  transactions,
  transfers,
  loading = false,
  loadFailed = false,
  disabled = false,
  isSettled = false,
  onAccountChanged,
  onAddTransaction,
}: Props) {
  const { language } = useLanguage();

  const t = translations[language];

  const [expandedAccount, setExpandedAccount] =
    useState<string | null>(null);

  const detailLabels = {
    en: {
      show: "View transactions",
      hide: "Hide transactions",
    },
    zh: {
      show: "查看交易明细",
      hide: "收起交易明细",
    },
    ms: {
      show: "Lihat transaksi",
      hide: "Sembunyikan transaksi",
    },
  }[language];

  const locked =
    disabled ||
    loading ||
    loadFailed ||
    isSettled;

  let totals: ReturnType<
    typeof calculateFundAccountTotals
  > | null = null;

  if (!loading && !loadFailed) {
    try {
      totals = calculateFundAccountTotals(
        accounts,
        transactions,
        date,
        transfers
      );
    } catch {
      totals = null;
    }
  }

  return (
    <section className="space-y-4 rounded-2xl border border-[#E4E9E1] bg-white p-4 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-[#174D3B]">
            {t.title}
          </h2>

          <p className="mt-1 text-sm text-[#78877D]">
            {t.description}
          </p>
        </div>

        <FundAccountManager
          bookId={bookId}
          date={date}
          accounts={accounts}
          disabled={locked}
          onChanged={onAccountChanged}
        />
      </div>

      {isSettled && (
        <div className="rounded-xl bg-[#EDF2EB] p-3 text-sm text-[#174D3B]">
          {t.locked}
        </div>
      )}

      {loading ? (
        <div className="rounded-xl bg-[#F7F8F3] p-8 text-center text-sm text-[#78877D]">
          {t.loading}
        </div>
      ) : loadFailed || !totals ? (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-xl bg-red-50 p-4 text-sm text-red-700"
        >
          <AlertCircle size={18} />

          {loadFailed
            ? t.failed
            : t.calculationFailed}
        </div>
      ) : (
        <>
          {totals.accounts.length === 0 && (
            <div className="rounded-xl border border-dashed border-[#DDE5DB] p-8 text-center">
              <Wallet
                size={30}
                className="mx-auto mb-3 text-[#78877D]"
              />

              <p className="text-sm text-[#78877D]">
                {t.empty}
              </p>
            </div>
          )}

          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {totals.accounts.map((item) => {
              const account = item.account;

              const detailKey = JSON.stringify([
                bookId,
                date,
                item.accountId,
              ]);

              const isExpanded =
                expandedAccount === detailKey;

              const name =
                item.isUnclassified
                  ? t.unclassified
                  : account?.name ?? t.missing;

              const canAdd =
                !locked &&
                account !== null &&
                !account.is_archived &&
                (
                  account.account_scope ===
                    "permanent" ||
                  account.active_date === date
                );

              return (
                <article
                  key={
                    item.accountId ??
                    "unclassified"
                  }
                  className="min-w-0 space-y-4 rounded-2xl border border-[#DDE5DB] bg-[#F7F8F3] p-4"
                >
                  <div className="flex items-start gap-3">
                    <div className="rounded-xl bg-[#E5EDE3] p-3 text-[#174D3B]">
                      <FundIcon
                        type={account?.account_type}
                      />
                    </div>

                    <div className="min-w-0 flex-1">
                      <h3 className="break-words font-bold text-[#174D3B]">
                        {name}
                      </h3>

                      <div className="mt-1 flex flex-wrap items-center gap-1 text-xs text-[#78877D]">
                        {account?.is_archived ? (
                          <>
                            <Archive size={13} />

                            {t.archived}
                          </>
                        ) : account?.account_scope ===
                          "temporary" ? (
                          <>
                            <Clock size={13} />

                            {t.temporary}
                          </>
                        ) : account ? (
                          t.permanent
                        ) : null}
                      </div>
                    </div>
                  </div>

                  <div>
                    <p className="text-xs font-medium text-[#78877D]">
                      {t.net}
                    </p>

                    <p
                      className={`mt-1 break-words text-2xl font-bold tabular-nums ${
                        item.netIncome < 0
                          ? "text-red-600"
                          : "text-[#174D3B]"
                      }`}
                    >
                      {formatMoney(item.netIncome)}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-3 border-t border-[#DDE5DB] pt-3">
                    <div className="min-w-0">
                      <p className="text-xs text-[#78877D]">
                        {t.income}
                      </p>

                      <p className="mt-1 break-words text-sm font-semibold text-[#174D3B]">
                        {formatMoney(
                          item.totalIncome
                        )}
                      </p>
                    </div>

                    <div className="min-w-0">
                      <p className="text-xs text-[#78877D]">
                        {t.expense}
                      </p>

                      <p className="mt-1 break-words text-sm font-semibold text-red-600">
                        {formatMoney(
                          item.totalExpense
                        )}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-3 border-t border-[#DDE5DB] pt-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs text-[#78877D]">
                        {t.transferIn}
                      </span>

                      <span className="break-all text-sm font-semibold text-[#174D3B]">
                        + {formatMoney(item.transferIn)}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs text-[#78877D]">
                        {t.transferOut}
                      </span>

                      <span className="break-all text-sm font-semibold text-red-600">
                        - {formatMoney(item.transferOut)}
                      </span>
                    </div>

                    <div className="rounded-xl bg-white p-3">
                      <p className="text-xs text-[#78877D]">
                        {t.cashFlow}
                      </p>

                      <p
                        className={`mt-1 break-words text-xl font-bold tabular-nums ${
                          item.netCashFlow < 0
                            ? "text-red-600"
                            : "text-[#174D3B]"
                        }`}
                      >
                        {formatMoney(item.netCashFlow)}
                      </p>
                    </div>
                  </div>

                  <p className="text-xs text-[#78877D]">
                    {t.transactions}:{" "}
                    {item.transactionCount}
                  </p>

                  {account &&
                    !account.is_archived &&
                    (
                      account.account_scope ===
                        "permanent" ||
                      account.active_date === date
                    ) && (
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          disabled={!canAdd}
                          onClick={() =>
                            onAddTransaction(
                              "income",
                              account.id
                            )
                          }
                          className="flex items-center justify-center gap-1 rounded-xl bg-[#174D3B] px-2 py-3 text-xs font-semibold text-white hover:bg-[#123D2F] disabled:opacity-40"
                        >
                          <Plus size={16} />

                          {t.addIncome}
                        </button>

                        <button
                          type="button"
                          disabled={!canAdd}
                          onClick={() =>
                            onAddTransaction(
                              "expense",
                              account.id
                            )
                          }
                          className="flex items-center justify-center gap-1 rounded-xl border border-red-200 bg-white px-2 py-3 text-xs font-semibold text-red-600 hover:bg-red-50 disabled:opacity-40"
                        >
                          <Minus size={16} />

                          {t.addExpense}
                        </button>
                      </div>
                    )}
                  <button
                    type="button"
                    aria-expanded={isExpanded}
                    onClick={() =>
                      setExpandedAccount((current) =>
                        current === detailKey
                          ? null
                          : detailKey
                      )
                    }
                    className="w-full rounded-xl border border-[#DDE5DB] bg-white px-3 py-3 text-sm font-semibold text-[#174D3B] transition hover:bg-[#E5EDE3]"
                  >
                    {isExpanded
                      ? detailLabels.hide
                      : detailLabels.show}
                  </button>

                  {isExpanded && (
                    <FundAccountDetails
                      key={detailKey}
                      bookId={bookId}
                      date={date}
                      item={item}
                      accounts={accounts}
                      transfers={transfers}
                    />
                  )}
                </article>
              );
            })}
          </div>

          <CreateFundAccount
            bookId={bookId}
            date={date}
            disabled={locked}
            onCreated={onAccountChanged}
          />
        </>
      )}

      <div className="flex items-start gap-2 rounded-xl bg-[#F7F8F3] p-3 text-xs leading-relaxed text-[#78877D]">
        <CircleHelp
          size={16}
          className="mt-0.5 shrink-0"
        />

        <p>{t.help}</p>
      </div>
    </section>
  );
}