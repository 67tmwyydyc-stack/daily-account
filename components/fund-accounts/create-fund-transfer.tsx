"use client";

import { useRef, useState } from "react";

import {
  ArrowLeftRight,
  ArrowDown,
  LoaderCircle,
  X,
} from "lucide-react";

import { useLanguage } from "@/lib/language";

import {
  type FundAccount,
  getAvailableFundAccounts,
} from "@/lib/fund-accounts/config";

import {
  createFundAccountTransfer,
  type FundAccountTransfer,
} from "@/lib/fund-accounts/transfers";

import {
  getMalaysiaDate,
  parseAmountToCents,
  formatMoney,
} from "@/lib/transactions/config";

const translations = {
  en: {
    title: "Internal Transfer",
    from: "Transfer from",
    to: "Transfer to",
    select: "Select account",
    amount: "Amount (RM)",
    notes: "Notes (optional)",
    cancel: "Cancel",
    save: "Confirm transfer",
    saving: "Transferring...",
    invalid: "Please check the transfer details.",
    failed: "Unable to confirm transfer. Refresh and check your records before trying again.",
    help: "Internal transfers do not increase income or expenses.",
    minimum: "At least two active fund accounts are required.",
    preview: "Transfer preview",
  },

  zh: {
    title: "内部转账",
    from: "转出账户",
    to: "转入账户",
    select: "请选择账户",
    amount: "转账金额 (RM)",
    notes: "备注（选填）",
    cancel: "取消",
    save: "确认转账",
    saving: "正在转账...",
    invalid: "请检查转账资料。",
    failed: "无法确认转账结果，请刷新并检查记录后再尝试。",
    help: "内部转账不会增加营业收入或开销。",
    minimum: "至少需要两个可用资金账户。",
    preview: "转账预览",
  },

  ms: {
    title: "Pindahan Dalaman",
    from: "Pindah dari",
    to: "Pindah ke",
    select: "Pilih akaun",
    amount: "Jumlah (RM)",
    notes: "Nota (pilihan)",
    cancel: "Batal",
    save: "Sahkan pindahan",
    saving: "Sedang memindah...",
    invalid: "Sila semak maklumat pindahan.",
    failed: "Pindahan tidak dapat disahkan. Muat semula dan semak rekod sebelum mencuba lagi.",
    help: "Pindahan dalaman tidak menambah pendapatan atau perbelanjaan.",
    minimum: "Sekurang-kurangnya dua akaun dana aktif diperlukan.",
    preview: "Pratonton pindahan",
  },
};

interface Props {
  bookId: string;
  date: string;
  accounts: FundAccount[];
  disabled?: boolean;
  onCreated: (
    transfer: FundAccountTransfer
  ) => void;
  onBusyChange?: (
    busy: boolean
  ) => void;
}

export default function CreateFundTransfer({
  bookId,
  date,
  accounts,
  disabled = false,
  onCreated,
  onBusyChange,
}: Props) {
  const { language } = useLanguage();
  const t = translations[language];

  const dialogRef =
    useRef<HTMLDialogElement>(null);

  const operation = useRef(false);
  const transferRequestId = useRef<string | null>(null);

  const [fromId, setFromId] = useState("");
  const [toId, setToId] = useState("");
  const [amount, setAmount] = useState("");
  const [notes, setNotes] = useState("");

  const [formDate, setFormDate] =
    useState(date);

  const [busy, setBusy] = useState(false);

  const [uncertain, setUncertain] =
    useState(false);

  const [error, setError] =
    useState<"invalid" | "failed" | null>(
      null
    );

  const availableAccounts =
    getAvailableFundAccounts(
      accounts.filter(
        (account) => account.book_id === bookId
      ),
      date
    );

  const locked =
    disabled ||
    busy ||
    date > getMalaysiaDate() ||
    availableAccounts.length < 2;

  const fromAccount =
    availableAccounts.find(
      (account) => account.id === fromId
    );

  const toAccount =
    availableAccounts.find(
      (account) => account.id === toId
    );

  const cents = parseAmountToCents(amount);

  const valid =
    Boolean(fromAccount) &&
    Boolean(toAccount) &&
    fromId !== toId &&
    cents !== null &&
    Array.from(notes).length <= 1000;

  const inputClass =
    "h-12 w-full rounded-xl border border-[#DDE5DB] bg-white px-4 text-sm outline-none focus:border-[#51856A]";

  function openDialog() {
    if (locked || operation.current || uncertain) return;

    transferRequestId.current = null;
    setFromId("");
    setToId("");
    setAmount("");
    setNotes("");
    setError(null);
    setUncertain(false);
    setFormDate(date);

    const dialog = dialogRef.current;

    if (dialog && !dialog.open) {
      dialog.showModal();
    }
  }

  function closeDialog() {
    if (operation.current) return;

    dialogRef.current?.close();
  }

  async function saveTransfer() {
    if (
      operation.current ||
      locked ||
      uncertain ||
      formDate !== date
    ) {
      return;
    }

    if (!valid || cents === null) {
      setError("invalid");
      return;
    }

    operation.current = true;
    setBusy(true);
    setError(null);
    onBusyChange?.(true);

    try {
      transferRequestId.current ??= crypto.randomUUID();

      const transfer =
        await createFundAccountTransfer({
          book_id: bookId,
          from_account_id: fromId,
          to_account_id: toId,
          amount: cents / 100,
          transfer_date: formDate,
          notes: notes.trim(),
        }, transferRequestId.current);

      transferRequestId.current = null;

      dialogRef.current?.close();

      onCreated(transfer);
    } catch {
      setError("failed");
      setUncertain(true);
    } finally {
      operation.current = false;
      setBusy(false);
      onBusyChange?.(false);
    }
  }

  return (
    <>
      <div className="space-y-2">
        <button
          type="button"
          disabled={locked || uncertain}
          onClick={openDialog}
          className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-[#CBD8CC] bg-white px-4 py-3 text-sm font-semibold text-[#174D3B] hover:bg-[#EDF2EB] disabled:opacity-40"
        >
          <ArrowLeftRight size={19} />

          {t.title}
        </button>

        {availableAccounts.length < 2 && (
          <p className="text-center text-xs text-[#78877D]">
            {t.minimum}
          </p>
        )}
      </div>

      <dialog
        ref={dialogRef}
        aria-labelledby="fund-transfer-title"
        onCancel={(event) => {
          event.preventDefault();
          closeDialog();
        }}
        className="fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-2xl bg-white p-5 text-[#173D30] shadow-2xl backdrop:bg-black/40 sm:p-7"
      >
        <div className="flex items-center justify-between gap-3">
          <h3
            id="fund-transfer-title"
            className="text-xl font-bold"
          >
            {t.title}
          </h3>

          <button
            type="button"
            disabled={busy}
            aria-label={t.cancel}
            onClick={closeDialog}
            className="rounded-lg p-2 text-[#68786F] disabled:opacity-40"
          >
            <X size={22} />
          </button>
        </div>

        <p className="mt-2 text-sm text-[#68786F]">
          {formDate}
        </p>

        <form
          noValidate
          className="mt-6"
          onSubmit={(event) => {
            event.preventDefault();
            void saveTransfer();
          }}
        >
          <fieldset
            disabled={
              busy ||
              disabled ||
              uncertain ||
              formDate !== date
            }
            className="min-w-0 space-y-4"
          >
            <div>
              <label
                htmlFor="transfer-from"
                className="mb-2 block text-sm font-semibold"
              >
                {t.from}
              </label>

              <select
                id="transfer-from"
                value={fromId}
                onChange={(event) => {
                  const value =
                    event.target.value;

                  setFromId(value);

                  if (value === toId) {
                    setToId("");
                  }

                  setError(null);
                }}
                className={inputClass}
              >
                <option value="">
                  {t.select}
                </option>

                {availableAccounts.map(
                  (account) => (
                    <option
                      key={account.id}
                      value={account.id}
                    >
                      {account.name}
                    </option>
                  )
                )}
              </select>
            </div>

            <div className="flex justify-center text-[#78877D]">
              <ArrowDown size={22} />
            </div>

            <div>
              <label
                htmlFor="transfer-to"
                className="mb-2 block text-sm font-semibold"
              >
                {t.to}
              </label>

              <select
                id="transfer-to"
                value={toId}
                onChange={(event) => {
                  setToId(event.target.value);
                  setError(null);
                }}
                className={inputClass}
              >
                <option value="">
                  {t.select}
                </option>

                {availableAccounts
                  .filter(
                    (account) =>
                      account.id !== fromId
                  )
                  .map((account) => (
                    <option
                      key={account.id}
                      value={account.id}
                    >
                      {account.name}
                    </option>
                  ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="transfer-amount"
                className="mb-2 block text-sm font-semibold"
              >
                {t.amount}
              </label>

              <input
                id="transfer-amount"
                type="text"
                inputMode="decimal"
                placeholder="0.00"
                maxLength={12}
                value={amount}
                onChange={(event) => {
                  setAmount(event.target.value);
                  setError(null);
                }}
                className="h-16 w-full rounded-xl border border-[#DDE5DB] px-4 text-3xl font-bold outline-none focus:border-[#51856A]"
              />
            </div>

            <div>
              <label
                htmlFor="transfer-notes"
                className="mb-2 block text-sm font-semibold"
              >
                {t.notes}
              </label>

              <textarea
                id="transfer-notes"
                rows={3}
                maxLength={1000}
                value={notes}
                onChange={(event) =>
                  setNotes(event.target.value)
                }
                className="w-full resize-y rounded-xl border border-[#DDE5DB] p-3 text-sm outline-none"
              />
            </div>

            {valid &&
              cents !== null &&
              fromAccount &&
              toAccount && (
                <div className="space-y-3 rounded-xl border border-[#DDE5DB] bg-[#F7F8F3] p-4">
                  <p className="text-xs font-semibold text-[#78877D]">
                    {t.preview}
                  </p>

                  <div className="flex items-center justify-between gap-3">
                    <span className="min-w-0 break-words text-sm font-medium">
                      {fromAccount.name}
                    </span>

                    <span className="shrink-0 font-bold text-red-600">
                      - {formatMoney(cents / 100)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    <span className="min-w-0 break-words text-sm font-medium">
                      {toAccount.name}
                    </span>

                    <span className="shrink-0 font-bold text-[#174D3B]">
                      + {formatMoney(cents / 100)}
                    </span>
                  </div>
                </div>
              )}

            <p className="rounded-xl bg-[#EDF2EB] p-3 text-xs leading-relaxed text-[#174D3B]">
              {t.help}
            </p>
          </fieldset>

          {error && (
            <p
              role="alert"
              className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700"
            >
              {t[error]}
            </p>
          )}

          <div className="mt-5 flex gap-3 border-t border-[#DDE5DB] pt-5">
            <button
              type="button"
              disabled={busy}
              onClick={closeDialog}
              className="h-12 flex-1 rounded-xl border border-[#DDE5DB] font-semibold disabled:opacity-40"
            >
              {t.cancel}
            </button>

            <button
              type="submit"
              disabled={
                locked ||
                !valid ||
                uncertain ||
                formDate !== date
              }
              className="flex h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-[#174D3B] text-sm font-semibold text-white disabled:opacity-40"
            >
              {busy && (
                <LoaderCircle
                  size={18}
                  className="animate-spin"
                />
              )}

              {busy ? t.saving : t.save}
            </button>
          </div>
        </form>
      </dialog>
    </>
  );
}