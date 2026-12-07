"use client";

import { useRef, useState } from "react";

import {
  ArrowRight,
  ArrowLeftRight,
  Undo2,
  LoaderCircle,
  Clock,
} from "lucide-react";

import { useLanguage } from "@/lib/language";

import {
  type FundAccount,
} from "@/lib/fund-accounts/config";

import {
  deleteFundAccountTransfer,
  type FundAccountTransfer,
} from "@/lib/fund-accounts/transfers";

import {
  formatMoney,
  getMalaysiaDate,
} from "@/lib/transactions/config";

const translations = {
  en: {
    title: "Internal Transfer Records",
    description: "Money moved between your own fund accounts.",
    empty: "No internal transfers for this date.",
    loading: "Loading transfers...",
    failed: "Unable to load transfer records.",
    cancelTransfer: "Cancel transfer",
    confirm: "Cancel this transfer? The original record will be retained.",
    deleteFailed: "Unable to confirm cancellation. Refresh and check your records.",
    missing: "Unavailable account",
    total: "Total transferred",
    count: "Transfers",
    locked: "Settled records are read-only.",
    help: "Internal transfers are excluded from total income and expenses.",
  },

  zh: {
    title: "内部转账记录",
    description: "查看资金账户之间的资金流动。",
    empty: "该日期暂无内部转账记录。",
    loading: "正在读取转账记录...",
    failed: "无法读取转账记录。",
    cancelTransfer: "撤销转账",
    confirm: "确定撤销这笔转账？原始记录将被保留。",
    deleteFailed: "无法确认撤销结果，请刷新并检查记录。",
    missing: "无法读取账户",
    total: "累计转账金额",
    count: "转账笔数",
    locked: "已结算记录仅供查看。",
    help: "内部转账不计入总收入及总开销。",
  },

  ms: {
    title: "Rekod Pindahan Dalaman",
    description: "Lihat aliran wang antara akaun dana anda.",
    empty: "Tiada pindahan dalaman pada tarikh ini.",
    loading: "Memuatkan rekod pindahan...",
    failed: "Gagal memuatkan rekod pindahan.",
    cancelTransfer: "Batalkan pindahan",
    confirm: "Batalkan pindahan ini? Rekod asal akan dikekalkan.",
    deleteFailed: "Pembatalan tidak dapat disahkan. Muat semula dan semak rekod.",
    missing: "Akaun tidak tersedia",
    total: "Jumlah pindahan",
    count: "Bilangan pindahan",
    locked: "Rekod yang telah ditutup hanya boleh dilihat.",
    help: "Pindahan dalaman tidak termasuk dalam jumlah pendapatan dan perbelanjaan.",
  },
};

interface Props {
  bookId: string;
  date: string;
  accounts: FundAccount[];
  transfers: FundAccountTransfer[];
  loading?: boolean;
  loadFailed?: boolean;
  disabled?: boolean;
  isSettled?: boolean;
  onDeleted: (
    transfer: FundAccountTransfer
  ) => void;
  onBusyChange?: (
    busy: boolean
  ) => void;
}

export default function FundTransferList({
  bookId,
  date,
  accounts,
  transfers,
  loading = false,
  loadFailed = false,
  disabled = false,
  isSettled = false,
  onDeleted,
  onBusyChange,
}: Props) {
  const { language } = useLanguage();

  const t = translations[language];

  const operation = useRef(false);

  const [deletingId, setDeletingId] =
    useState<string | null>(null);

  const [error, setError] =
    useState(false);

  const activeTransfers = transfers
    .filter(
      (transfer) =>
        transfer.book_id === bookId &&
        transfer.transfer_date === date &&
        !transfer.is_deleted
    )
    .sort(
      (a, b) =>
        b.created_at.localeCompare(
          a.created_at
        ) ||
        b.id.localeCompare(a.id)
    );

  const accountMap = new Map(
    accounts
      .filter(
        (account) =>
          account.book_id === bookId
      )
      .map(
        (account) => [
          account.id,
          account.name,
        ]
      )
  );

  let totalCents = 0;

  for (const transfer of activeTransfers) {
    totalCents += Math.round(
      transfer.amount * 100
    );
  }

  const totalValid =
    Number.isSafeInteger(totalCents);

  const locked =
    disabled ||
    loading ||
    loadFailed ||
    isSettled ||
    deletingId !== null ||
    date > getMalaysiaDate();

  function getAccountName(
    accountId: string
  ): string {
    return (
      accountMap.get(accountId) ??
      t.missing
    );
  }

  function formatTime(
    value: string
  ): string {
    const timestamp = new Date(value);

    if (
      Number.isNaN(
        timestamp.getTime()
      )
    ) {
      return "—";
    }

    return new Intl.DateTimeFormat(
      language === "zh"
        ? "zh-MY"
        : language === "ms"
          ? "ms-MY"
          : "en-MY",
      {
        timeZone: "Asia/Kuala_Lumpur",
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      }
    ).format(timestamp);
  }

  async function cancelTransfer(
    transfer: FundAccountTransfer
  ) {
    if (
      locked ||
      operation.current ||
      transfer.book_id !== bookId ||
      transfer.transfer_date !== date ||
      transfer.is_deleted
    ) {
      return;
    }

    if (!window.confirm(t.confirm)) {
      return;
    }

    operation.current = true;

    setDeletingId(transfer.id);
    setError(false);
    onBusyChange?.(true);

    try {
      const deleted =
        await deleteFundAccountTransfer(
          bookId,
          transfer.id
        );

      onDeleted(deleted);
    } catch {
      setError(true);
    } finally {
      operation.current = false;
      setDeletingId(null);
      onBusyChange?.(false);
    }
  }

  return (
    <section className="space-y-4 rounded-2xl border border-[#DDE5DB] bg-white p-4 sm:p-6">
      <div className="flex items-start gap-3">
        <div className="rounded-xl bg-[#EDF2EB] p-3 text-[#174D3B]">
          <ArrowLeftRight size={22} />
        </div>

        <div className="min-w-0 flex-1">
          <h3 className="text-lg font-bold text-[#174D3B]">
            {t.title}
          </h3>

          <p className="mt-1 text-xs text-[#78877D]">
            {t.description}
          </p>
        </div>
      </div>

      {isSettled && (
        <p className="rounded-xl bg-[#EDF2EB] p-3 text-xs text-[#174D3B]">
          {t.locked}
        </p>
      )}

      {error && (
        <p
          role="alert"
          className="rounded-xl bg-red-50 p-3 text-sm text-red-700"
        >
          {t.deleteFailed}
        </p>
      )}

      {loading ? (
        <div className="flex items-center justify-center gap-2 py-8 text-sm text-[#78877D]">
          <LoaderCircle
            size={20}
            className="animate-spin"
          />

          {t.loading}
        </div>
      ) : loadFailed || !totalValid ? (
        <p
          role="alert"
          className="rounded-xl bg-red-50 p-3 text-sm text-red-700"
        >
          {t.failed}
        </p>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 rounded-xl bg-[#F7F8F3] p-4">
            <div className="min-w-0">
              <p className="text-xs text-[#78877D]">
                {t.total}
              </p>

              <p className="mt-1 break-words text-xl font-bold text-[#174D3B]">
                {formatMoney(
                  totalCents / 100
                )}
              </p>
            </div>

            <div>
              <p className="text-xs text-[#78877D]">
                {t.count}
              </p>

              <p className="mt-1 text-xl font-bold text-[#174D3B]">
                {activeTransfers.length}
              </p>
            </div>
          </div>

          {activeTransfers.length === 0 ? (
            <div className="py-8 text-center">
              <ArrowLeftRight
                size={30}
                className="mx-auto mb-3 text-[#819187]"
              />

              <p className="text-sm text-[#78877D]">
                {t.empty}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {activeTransfers.map(
                (transfer) => (
                  <article
                    key={transfer.id}
                    className="space-y-3 rounded-xl border border-[#DDE5DB] p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex min-w-0 flex-wrap items-center gap-2 text-sm font-semibold">
                        <span className="break-all text-red-600">
                          {getAccountName(
                            transfer.from_account_id
                          )}
                        </span>

                        <ArrowRight
                          size={17}
                          className="shrink-0 text-[#78877D]"
                        />

                        <span className="break-all text-[#174D3B]">
                          {getAccountName(
                            transfer.to_account_id
                          )}
                        </span>
                      </div>

                      <p className="break-all text-lg font-bold tabular-nums text-[#174D3B]">
                        {formatMoney(
                          transfer.amount
                        )}
                      </p>
                    </div>

                    {transfer.notes && (
                      <p className="whitespace-pre-wrap break-words text-sm text-[#68786F]">
                        {transfer.notes}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#EDF2EB] pt-3">
                      <div className="flex items-center gap-1 text-xs text-[#78877D]">
                        <Clock size={13} />

                        {formatTime(
                          transfer.created_at
                        )}
                      </div>

                      {!isSettled && (
                        <button
                          type="button"
                          disabled={locked}
                          onClick={() =>
                            void cancelTransfer(
                              transfer
                            )
                          }
                          className="flex items-center gap-1 rounded-lg px-2 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 disabled:opacity-40"
                        >
                          {deletingId ===
                          transfer.id ? (
                            <LoaderCircle
                              size={15}
                              className="animate-spin"
                            />
                          ) : (
                            <Undo2 size={15} />
                          )}

                          {t.cancelTransfer}
                        </button>
                      )}
                    </div>
                  </article>
                )
              )}
            </div>
          )}
        </>
      )}

      <p className="text-xs leading-relaxed text-[#78877D]">
        {t.help}
      </p>
    </section>
  );
}