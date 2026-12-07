"use client";

import { LockKeyhole, History } from "lucide-react";
import { useLanguage } from "@/lib/language";
import { formatMoney } from "@/lib/transactions/config";
import type { DailySettlement } from "@/lib/settlements/api";

const translations = {
  en: {
    title: "Fund Account Snapshot",
    description: "Account names and amounts saved at settlement.",
    legacy: "This settlement was created before account snapshots were available.",
    invalid: "Unable to validate the settlement snapshot.",
    unclassified: "Unclassified",
    missing: "Unavailable account",
    income: "Income",
    expense: "Expenses",
    net: "Net amount",
    transferIn: "Transfer in",
    transferOut: "Transfer out",
    cashFlow: "Net cash flow",
    total: "Total net cash flow",
    version: "Settlement version",
    empty: "No fund accounts recorded.",
    help: "These amounts are historical records, not actual account balances.",
  },
  zh: {
    title: "资金账户结算快照",
    description: "保留结算时的账户名称及金额。",
    legacy: "该记录结算时尚未启用资金账户快照。",
    invalid: "无法验证结算快照。",
    unclassified: "未分类账户",
    missing: "无法读取账户",
    income: "收入",
    expense: "开销",
    net: "收支净额",
    transferIn: "内部转入",
    transferOut: "内部转出",
    cashFlow: "资金净流动",
    total: "资金净流动合计",
    version: "结算版本",
    empty: "没有资金账户记录。",
    help: "这里显示的是历史结算记录，并非实际账户余额。",
  },
  ms: {
    title: "Rekod Penutupan Akaun Dana",
    description: "Nama dan jumlah akaun disimpan semasa penutupan.",
    legacy: "Rekod ini ditutup sebelum fungsi rekod akaun dana tersedia.",
    invalid: "Rekod penutupan tidak dapat disahkan.",
    unclassified: "Belum dikategorikan",
    missing: "Akaun tidak tersedia",
    income: "Pendapatan",
    expense: "Perbelanjaan",
    net: "Jumlah bersih",
    transferIn: "Pindahan masuk",
    transferOut: "Pindahan keluar",
    cashFlow: "Aliran tunai bersih",
    total: "Jumlah aliran tunai bersih",
    version: "Versi penutupan",
    empty: "Tiada rekod akaun dana.",
    help: "Jumlah ini ialah rekod sejarah, bukan baki akaun sebenar.",
  },
};

function cents(value: unknown): number {
  if (typeof value !== "number") {
    throw new Error("INVALID_SNAPSHOT_AMOUNT");
  }

  const result = Math.round(value * 100);

  if (
    !Number.isSafeInteger(result) ||
    Math.abs(value * 100 - result) > 0.001
  ) {
    throw new Error("INVALID_SNAPSHOT_AMOUNT");
  }

  return result;
}

function add(a: number, b: number): number {
  const result = a + b;

  if (!Number.isSafeInteger(result)) {
    throw new Error("SNAPSHOT_OVERFLOW");
  }

  return result;
}

function validateSnapshot(
  settlement: DailySettlement
): boolean {
  const snapshot = settlement.fund_account_snapshot;

  if (!snapshot) return false;

  try {
    if (
      snapshot.schema_version !== 1 ||
      snapshot.date !== settlement.settlement_date ||
      snapshot.settlement_version !== settlement.settlement_version ||
      !Array.isArray(snapshot.accounts)
    ) {
      return false;
    }

    let income = 0;
    let expense = 0;
    let transferIn = 0;
    let transferOut = 0;
    let cashFlow = 0;
    let count = 0;

    const seen = new Set<string | null>();

    for (const row of snapshot.accounts) {
      if (
        !row ||
        (
          row.account_id !== null &&
          typeof row.account_id !== "string"
        ) ||
        (
          row.account_name !== null &&
          typeof row.account_name !== "string"
        ) ||
        seen.has(row.account_id)
      ) {
        return false;
      }

      seen.add(row.account_id);

      const i = cents(row.total_income);
      const e = cents(row.total_expense);
      const ti = cents(row.transfer_in);
      const to = cents(row.transfer_out);
      const net = cents(row.net_income);
      const flow = cents(row.net_cash_flow);

      if (
        i < 0 ||
        e < 0 ||
        ti < 0 ||
        to < 0 ||
        net !== add(i, -e) ||
        flow !== add(add(net, ti), -to) ||
        !Number.isSafeInteger(row.transaction_count) ||
        row.transaction_count < 0
      ) {
        return false;
      }

      income = add(income, i);
      expense = add(expense, e);
      transferIn = add(transferIn, ti);
      transferOut = add(transferOut, to);
      cashFlow = add(cashFlow, flow);
      count = add(count, row.transaction_count);
    }

    return (
      income === cents(settlement.total_income) &&
      expense === cents(settlement.total_expense) &&
      income === cents(snapshot.total_income) &&
      expense === cents(snapshot.total_expense) &&
      transferIn === transferOut &&
      transferIn === cents(snapshot.transfers.total_amount) &&
      cashFlow === cents(settlement.net_income) &&
      cashFlow === cents(snapshot.net_income) &&
      count === settlement.transaction_count &&
      count === snapshot.transaction_count
    );
  } catch {
    return false;
  }
}

export default function FundAccountSnapshot({
  settlement,
}: {
  settlement: DailySettlement;
}) {
  const { language } = useLanguage();
  const t = translations[language];

  if (settlement.status !== "settled") {
    return null;
  }

  const snapshot = settlement.fund_account_snapshot;

  const valid = validateSnapshot(settlement);

  return (
    <section className="space-y-4 rounded-2xl border border-[#DDE5DB] bg-white p-4 sm:p-6">
      <div className="flex items-start gap-3">
        <div className="rounded-xl bg-[#EDF2EB] p-3 text-[#174D3B]">
          <History size={22} />
        </div>

        <div className="min-w-0 flex-1">
          <h2 className="text-lg font-bold text-[#174D3B]">
            {t.title}
          </h2>

          <p className="mt-1 text-xs text-[#78877D]">
            {t.description}
          </p>
        </div>

        <LockKeyhole
          size={18}
          className="text-[#78877D]"
        />
      </div>

      {!snapshot ? (
        <p className="rounded-xl bg-[#F7F8F3] p-4 text-sm text-[#78877D]">
          {t.legacy}
        </p>
      ) : !valid ? (
        <p
          role="alert"
          className="rounded-xl bg-red-50 p-4 text-sm text-red-700"
        >
          {t.invalid}
        </p>
      ) : (
        <>
          <p className="text-xs text-[#78877D]">
            {t.version}: {settlement.settlement_version}
          </p>

          {snapshot.accounts.length === 0 && (
            <p className="py-4 text-center text-sm text-[#78877D]">
              {t.empty}
            </p>
          )}

          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {snapshot.accounts.map((row) => (
              <article
                key={row.account_id ?? "unclassified"}
                className="min-w-0 space-y-3 rounded-2xl border border-[#DDE5DB] bg-[#F7F8F3] p-4"
              >
                <h3 className="break-words font-bold text-[#174D3B]">
                  {row.account_id === null
                    ? t.unclassified
                    : row.account_name ?? t.missing}
                </h3>

                {[
                  {
                    label: t.income,
                    amount: row.total_income,
                    negative: false,
                  },
                  {
                    label: t.expense,
                    amount: row.total_expense,
                    negative: true,
                  },
                  {
                    label: t.net,
                    amount: row.net_income,
                    negative: row.net_income < 0,
                  },
                  {
                    label: t.transferIn,
                    amount: row.transfer_in,
                    negative: false,
                  },
                  {
                    label: t.transferOut,
                    amount: row.transfer_out,
                    negative: true,
                  },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="flex items-center justify-between gap-2"
                  >
                    <span className="text-xs text-[#78877D]">
                      {item.label}
                    </span>

                    <span
                      className={`break-all text-sm font-semibold ${
                        item.negative
                          ? "text-red-600"
                          : "text-[#174D3B]"
                      }`}
                    >
                      {formatMoney(item.amount)}
                    </span>
                  </div>
                ))}

                <div className="rounded-xl bg-white p-3">
                  <p className="text-xs text-[#78877D]">
                    {t.cashFlow}
                  </p>

                  <p
                    className={`mt-1 break-words text-xl font-bold ${
                      row.net_cash_flow < 0
                        ? "text-red-600"
                        : "text-[#174D3B]"
                    }`}
                  >
                    {formatMoney(row.net_cash_flow)}
                  </p>
                </div>
              </article>
            ))}
          </div>

          <div className="rounded-xl bg-[#EDF2EB] p-4">
            <p className="text-xs text-[#78877D]">
              {t.total}
            </p>

            <p
              className={`mt-1 text-2xl font-bold ${
                snapshot.net_income < 0
                  ? "text-red-600"
                  : "text-[#174D3B]"
              }`}
            >
              {formatMoney(snapshot.net_income)}
            </p>
          </div>
        </>
      )}

      <p className="text-xs text-[#78877D]">
        {t.help}
      </p>
    </section>
  );
}