"use client";

import { useRef, useState } from "react";

import {
  Settings2,
  Wallet,
  Pencil,
  X,
  Archive,
  RotateCcw,
  LoaderCircle,
  Clock,
  CalendarDays,
  Check,
} from "lucide-react";

import { useLanguage } from "@/lib/language";

import {
  type FundAccount,
  isValidFundAccountName,
} from "@/lib/fund-accounts/config";

import {
  updateFundAccount,
} from "@/lib/fund-accounts/api";

import CreateFundAccount from "./create-fund-account";

import {
  getFundAccountRecycleBin,
  recycleFundAccount,
  restoreRecycledFundAccount,
  type RecycledFundAccount,
} from "@/lib/fund-accounts/recycle-api";

import {
  recycleTranslations,
} from "@/lib/fund-accounts/recycle-translations";

import { Trash2 } from "lucide-react";

const translations = {
  en: {
    title: "Manage Fund Accounts",
    description: "Manage permanent and temporary accounts.",
    permanent: "Permanent",
    temporary: "Temporary",
    archived: "Archived",
    edit: "Edit",
    name: "Account name",
    order: "Display order",
    orderHelp: "Smaller numbers appear first.",
    convert: "Keep permanently",
    convertHelp: "Make this account available every day.",
    archive: "Archive account",
    restore: "Restore account",
    archiveConfirm: "Archive this account? Existing records will be retained.",
    restoreConfirm: "Restore this account?",
    cancel: "Cancel",
    close: "Close",
    save: "Save changes",
    saving: "Saving...",
    empty: "No fund accounts yet.",
    showArchived: "Show archived accounts",
    showPrevious: "Show other temporary accounts",
    invalid: "Please check the account settings.",
    duplicate: "This account name already exists.",
    settled: "This temporary account belongs to a settled date.",
    limit: "Account limit reached.",
    failed: "Unable to update account. Please refresh before trying again.",
    success: "Account updated successfully.",
    help: "Archived accounts retain their transaction history.",
  },

  zh: {
    title: "管理资金账户",
    description: "管理长期及临时资金账户。",
    permanent: "长期账户",
    temporary: "临时账户",
    archived: "已停用",
    edit: "编辑",
    name: "账户名称",
    order: "显示顺序",
    orderHelp: "数字越小，排列越靠前。",
    convert: "转为长期账户",
    convertHelp: "以后每天自动显示此账户。",
    archive: "停用账户",
    restore: "恢复账户",
    archiveConfirm: "确定停用此账户？已有交易记录将继续保留。",
    restoreConfirm: "确定恢复此账户？",
    cancel: "取消",
    close: "关闭",
    save: "保存修改",
    saving: "正在保存...",
    empty: "暂时没有资金账户。",
    showArchived: "显示已停用账户",
    showPrevious: "显示其他日期的临时账户",
    invalid: "请检查账户设置。",
    duplicate: "相同名称的账户已经存在。",
    settled: "此临时账户所属日期已经结算。",
    limit: "已达到资金账户数量限制。",
    failed: "无法修改账户，请刷新后再尝试。",
    success: "账户修改成功。",
    help: "停用账户不会删除之前的交易记录。",
  },

  ms: {
    title: "Urus Akaun Dana",
    description: "Urus akaun kekal dan sementara.",
    permanent: "Akaun kekal",
    temporary: "Akaun sementara",
    archived: "Diarkibkan",
    edit: "Edit",
    name: "Nama akaun",
    order: "Susunan paparan",
    orderHelp: "Nombor kecil dipaparkan dahulu.",
    convert: "Jadikan akaun kekal",
    convertHelp: "Paparkan akaun ini setiap hari.",
    archive: "Arkibkan akaun",
    restore: "Pulihkan akaun",
    archiveConfirm: "Arkibkan akaun ini? Rekod sedia ada akan dikekalkan.",
    restoreConfirm: "Pulihkan akaun ini?",
    cancel: "Batal",
    close: "Tutup",
    save: "Simpan perubahan",
    saving: "Menyimpan...",
    empty: "Belum ada akaun dana.",
    showArchived: "Paparkan akaun diarkibkan",
    showPrevious: "Paparkan akaun sementara tarikh lain",
    invalid: "Sila semak tetapan akaun.",
    duplicate: "Nama akaun ini sudah wujud.",
    settled: "Tarikh akaun sementara ini telah ditutup.",
    limit: "Had bilangan akaun telah dicapai.",
    failed: "Gagal mengemas kini akaun. Muat semula sebelum mencuba lagi.",
    success: "Akaun berjaya dikemas kini.",
    help: "Rekod transaksi akaun diarkibkan akan dikekalkan.",
  },
};

interface Props {
  bookId: string;
  date: string;
  accounts: FundAccount[];
  disabled?: boolean;
  onChanged: (account: FundAccount) => void;
}

export default function FundAccountManager({
  bookId,
  date,
  accounts,
  disabled = false,
  onChanged,
}: Props) {
  const { language } = useLanguage();
  const t = translations[language];
  const rt = recycleTranslations[language];

  const [recycleItems, setRecycleItems] =
    useState<RecycledFundAccount[]>([]);

  const [recycleReady, setRecycleReady] =
    useState(false);

  const [recycleMessage, setRecycleMessage] =
    useState("");

  const [showRecycle, setShowRecycle] =
    useState(false);

  const dialogRef =
    useRef<HTMLDialogElement>(null);

  const operation = useRef(false);

  const [busy, setBusy] = useState(false);

  const [editingId, setEditingId] =
    useState<string | null>(null);

  const [name, setName] = useState("");

  const [sortOrder, setSortOrder] =
    useState("0");

  const [makePermanent, setMakePermanent] =
    useState(false);

  const [showArchived, setShowArchived] =
    useState(false);

  const [showPrevious, setShowPrevious] =
    useState(false);

  const [message, setMessage] =
    useState("");

  const visibleAccounts = accounts
    .filter((account) => {
      if (
        recycleItems.some(
          (item) => item.account_id === account.id
        )
      ) return false;

      if (account.is_archived && !recycleReady) {
        return false;
      }
      if (account.book_id !== bookId) return false;
      if (
        account.is_archived &&
        !showArchived
      ) {
        return false;
      }

      if (
        account.account_scope === "temporary" &&
        account.active_date !== date &&
        !showPrevious
      ) {
        return false;
      }

      return true;
    })
    .sort(
      (a, b) =>
        Number(a.is_archived) -
          Number(b.is_archived) ||
        a.sort_order - b.sort_order ||
        a.created_at.localeCompare(b.created_at) ||
        a.id.localeCompare(b.id)
    );

  async function loadRecycleBin() {
    if (operation.current || disabled) return;

    operation.current = true;
    setBusy(true);
    setRecycleReady(false);
    setRecycleMessage("");
    setRecycleItems([]);

    try {
      const items = await getFundAccountRecycleBin(bookId);
      setRecycleItems(items);
      setRecycleReady(true);
    } catch {
      setRecycleMessage(rt.failed);
    } finally {
      operation.current = false;
      setBusy(false);
    }
  }

  async function changeRecycle(
    accountId: string,
    restoring: boolean
  ) {
    if (
      disabled ||
      operation.current ||
      !recycleReady
    ) return;

    const account = accounts.find(
      (item) =>
        item.id === accountId &&
        item.book_id === bookId
    );

    if (!restoring && !account) return;

    if (!restoring) {
      const confirmed = window.confirm(
        `${rt.confirmTitle}\n\n${account?.name ?? ""}\n\n${rt.confirmMessage}\n${rt.freeRetention}`
      );

      if (!confirmed) return;
    }

    operation.current = true;
    setBusy(true);
    setRecycleReady(false);
    setRecycleMessage("");

    try {
      if (restoring) {
        await restoreRecycledFundAccount(bookId, accountId);
      } else {
        await recycleFundAccount(bookId, accountId);
      }

      // Reload authoritative account and recycle data.
      window.location.reload();
    } catch {
      setRecycleItems([]);
      setRecycleMessage(rt.failed);
    } finally {
      operation.current = false;
      setBusy(false);
    }
  }

  function openManager() {
    if (disabled || operation.current) {
      return;
    }

    setEditingId(null);
    setMessage("");
    setShowArchived(true);
    setShowPrevious(false);

    const dialog = dialogRef.current;

    if (dialog && !dialog.open) {
      dialog.showModal();
      setShowRecycle(false);
      void loadRecycleBin();
    }
  }

  function closeManager() {
    if (operation.current) {
      return;
    }

    setEditingId(null);
    dialogRef.current?.close();
  }

  function startEdit(account: FundAccount) {
    if (disabled || operation.current) {
      return;
    }

    setEditingId(account.id);
    setName(account.name);
    setSortOrder(String(account.sort_order));
    setMakePermanent(false);
    setMessage("");
  }

  function cancelEdit() {
    if (operation.current) {
      return;
    }

    setEditingId(null);
    setMessage("");
  }

  function handleError(error: unknown) {
    const code =
      error instanceof Error
        ? error.message
        : "";

    switch (code) {
      case "FUND_ACCOUNT_NAME_EXISTS":
        setMessage("duplicate");
        break;

      case "ACCOUNTING_DATE_SETTLED":
        setMessage("settled");
        break;

      case "FUND_ACCOUNT_LIMIT":
        setMessage("limit");
        break;

      case "INVALID_ACCOUNT_NAME":
      case "INVALID_ACCOUNT_SETTINGS":
        setMessage("invalid");
        break;

      default:
        setMessage("failed");
    }
  }

  async function saveAccount(
    account: FundAccount
  ) {
    if (disabled || operation.current) {
      return;
    }

    const order = Number(sortOrder);

    if (
      !isValidFundAccountName(name) ||
      !/^\d+$/.test(sortOrder) ||
      !Number.isSafeInteger(order) ||
      order < 0 ||
      order > 1000000
    ) {
      setMessage("invalid");
      return;
    }

    operation.current = true;
    setBusy(true);
    setMessage("");

    try {
      const updated = await updateFundAccount(
        account.id,
        {
          name: name.trim(),
          sort_order: order,
          is_archived: account.is_archived,
          make_permanent: makePermanent,
        }
      );

      onChanged(updated);
      setEditingId(null);
      setMessage("success");
    } catch (error) {
      handleError(error);
    } finally {
      operation.current = false;
      setBusy(false);
    }
  }

  async function toggleArchive(
    account: FundAccount
  ) {
    if (disabled || operation.current) {
      return;
    }

    const confirmed = window.confirm(
      account.is_archived
        ? t.restoreConfirm
        : t.archiveConfirm
    );

    if (!confirmed) {
      return;
    }

    operation.current = true;
    setBusy(true);
    setMessage("");

    try {
      const updated = await updateFundAccount(
        account.id,
        {
          name: account.name,
          sort_order: account.sort_order,
          is_archived: !account.is_archived,
        }
      );

      onChanged(updated);
      setEditingId(null);
      setMessage("success");
    } catch (error) {
      handleError(error);
    } finally {
      operation.current = false;
      setBusy(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={openManager}
        disabled={disabled || busy}
        className="flex items-center justify-center gap-2 rounded-xl border border-[#DDE5DB] bg-white px-4 py-3 text-sm font-semibold text-[#174D3B] hover:bg-[#EDF2EB] disabled:opacity-50"
      >
        <Settings2 size={18} />

        {t.title}
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby="fund-manager-title"
        onCancel={(event) => {
          event.preventDefault();
          closeManager();
        }}
        className="fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-2xl overflow-y-auto rounded-2xl bg-white p-5 text-[#173D30] shadow-2xl backdrop:bg-black/40 sm:p-7"
      >
        <div className="space-y-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2
                id="fund-manager-title"
                className="text-xl font-bold"
              >
                {t.title}
              </h2>

              <p className="mt-1 text-sm text-[#78877D]">
                {t.description}
              </p>
            </div>

            <button
              type="button"
              onClick={closeManager}
              disabled={busy}
              aria-label={t.close}
              className="rounded-lg p-2 hover:bg-[#EDF2EB] disabled:opacity-40"
            >
              <X size={22} />
            </button>
          </div>

          <CreateFundAccount
            bookId={bookId}
            date={date}
            disabled={
              disabled ||
              busy ||
              editingId !== null
            }
            onCreated={(account) => {
              onChanged(account);
              setMessage("success");
            }}
          />

          <div className="space-y-2 rounded-xl bg-[#F7F8F3] p-3">
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={showArchived}
                disabled={busy}
                onChange={(event) =>
                  setShowArchived(
                    event.target.checked
                  )
                }
                className="accent-[#174D3B]"
              />

              {t.showArchived}
            </label>

            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={showPrevious}
                disabled={busy}
                onChange={(event) =>
                  setShowPrevious(
                    event.target.checked
                  )
                }
                className="accent-[#174D3B]"
              />

              {t.showPrevious}
            </label>
          </div>

          {message && (
            <div
              role="status"
              className={`rounded-xl p-3 text-sm ${
                message === "success"
                  ? "bg-green-50 text-green-800"
                  : "bg-red-50 text-red-700"
              }`}
            >
              {t[message as keyof typeof t] ??
                t.failed}
            </div>
          )}

          <section className="space-y-3 rounded-xl border border-[#DDE5DB] p-3">
            <button
              type="button"
              disabled={busy || disabled}
              onClick={() => setShowRecycle((value) => !value)}
              className="flex w-full items-center justify-between gap-2 text-sm font-semibold"
            >
              <span className="flex items-center gap-2">
                <Trash2 size={17} />
                {rt.title}
              </span>
              {recycleReady ? recycleItems.length : "—"}
            </button>

            {recycleMessage && (
              <p role="alert" className="text-sm text-red-600">
                {recycleMessage}
              </p>
            )}

            {!recycleReady && !busy && (
              <button
                type="button"
                disabled={disabled}
                onClick={() => void loadRecycleBin()}
                className="text-sm font-semibold underline"
              >
                {rt.refresh}
              </button>
            )}

            {showRecycle && (
              <div className="space-y-3">
                <p className="text-xs text-[#78877D]">
                  {rt.freeRetention} · {rt.paidRetention}
                </p>

                {busy && (
                  <p className="text-sm">{rt.loading}</p>
                )}

                {recycleReady && recycleItems.length === 0 && (
                  <p className="py-4 text-center text-sm text-[#78877D]">
                    {rt.empty}
                  </p>
                )}

                {recycleReady && recycleItems.map((item) => (
                  <div
                    key={item.account_id}
                    className="flex flex-wrap items-center gap-3 rounded-lg bg-[#F7F8F3] p-3"
                  >
                    <Wallet size={20} />

                    <div className="min-w-0 flex-1">
                      <p className="break-words font-semibold">
                        {item.name}
                      </p>
                      <p className="text-xs text-[#78877D]">
                        {rt.remaining}: {item.days_remaining}
                      </p>
                    </div>

                    <button
                      type="button"
                      disabled={disabled || busy}
                      onClick={() =>
                        void changeRecycle(item.account_id, true)
                      }
                      className="flex items-center gap-1 rounded-lg border border-[#DDE5DB] px-3 py-2 text-xs font-semibold disabled:opacity-50"
                    >
                      <RotateCcw size={15} />
                      {rt.restore}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>

          <div className="space-y-3">
            {visibleAccounts.length === 0 && (
              <div className="rounded-xl border border-dashed border-[#DDE5DB] p-8 text-center text-sm text-[#78877D]">
                {t.empty}
              </div>
            )}

            {visibleAccounts.map((account) => (
              <div
                key={account.id}
                className="rounded-xl border border-[#DDE5DB] p-4"
              >
                <div className="flex items-start gap-3">
                  <div className="rounded-xl bg-[#EDF2EB] p-3 text-[#174D3B]">
                    <Wallet size={21} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="break-words font-semibold">
                      {account.name}
                    </p>

                    <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[#78877D]">
                      {account.account_scope ===
                      "permanent" ? (
                        <>
                          <CalendarDays size={13} />

                          {t.permanent}
                        </>
                      ) : (
                        <>
                          <Clock size={13} />

                          {t.temporary}

                          {account.active_date}
                        </>
                      )}

                      {account.is_archived && (
                        <span className="rounded-md bg-gray-100 px-2 py-1 text-gray-600">
                          {t.archived}
                        </span>
                      )}
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={disabled || busy}
                    onClick={() =>
                      startEdit(account)
                    }
                    aria-label={t.edit}
                    title={t.edit}
                    className="rounded-lg p-2 hover:bg-[#EDF2EB] disabled:opacity-40"
                  >
                    <Pencil size={17} />
                  </button>
                </div>

                {editingId === account.id && (
                  <div className="mt-4 space-y-4 border-t border-[#E4E9E1] pt-4">
                    <label className="block">
                      <span className="mb-2 block text-sm font-semibold">
                        {t.name} <span className="text-red-600" aria-hidden="true">*</span>
                      </span>

                      <input
                        type="text"
                        required
                        aria-required={true}
                        value={name}
                        maxLength={100}
                        disabled={busy}
                        onChange={(event) =>
                          setName(
                            event.target.value
                          )
                        }
                        className="h-11 w-full rounded-xl border border-[#DDE5DB] px-3 outline-none focus:border-[#174D3B]"
                      />
                    </label>

                    <label className="block">
                      <span className="mb-2 block text-sm font-semibold">
                        {t.order}
                      </span>

                      <input
                        type="number"
                        min={0}
                        max={1000000}
                        step={1}
                        value={sortOrder}
                        disabled={busy}
                        onChange={(event) =>
                          setSortOrder(
                            event.target.value
                          )
                        }
                        className="h-11 w-full rounded-xl border border-[#DDE5DB] px-3 outline-none focus:border-[#174D3B]"
                      />

                      <span className="mt-1 block text-xs text-[#78877D]">
                        {t.orderHelp}
                      </span>
                    </label>

                    {account.account_scope ===
                      "temporary" && (
                      <label className="flex items-start gap-3 rounded-xl bg-[#F7F8F3] p-3">
                        <input
                          type="checkbox"
                          checked={makePermanent}
                          disabled={busy}
                          onChange={(event) =>
                            setMakePermanent(
                              event.target.checked
                            )
                          }
                          className="mt-1 accent-[#174D3B]"
                        />

                        <span>
                          <span className="block text-sm font-semibold">
                            {t.convert}
                          </span>

                          <span className="mt-1 block text-xs text-[#78877D]">
                            {t.convertHelp}
                          </span>
                        </span>
                      </label>
                    )}

                    <div className="flex gap-2">
                      <button
                        type="button"
                        disabled={busy}
                        onClick={cancelEdit}
                        className="rounded-xl border border-[#DDE5DB] px-4 py-3 text-sm font-semibold disabled:opacity-50"
                      >
                        {t.cancel}
                      </button>

                      <button
                        type="button"
                        disabled={disabled || busy || !isValidFundAccountName(name)}
                        onClick={() =>
                          saveAccount(account)
                        }
                        className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#174D3B] px-4 py-3 text-sm font-semibold text-white disabled:opacity-50"
                      >
                        {busy ? (
                          <LoaderCircle
                            size={17}
                            className="animate-spin"
                          />
                        ) : (
                          <Check size={17} />
                        )}

                        {busy ? t.saving : t.save}
                      </button>
                    </div>
                  </div>
                )}

                {editingId !== account.id && (
                  <div className="mt-3 flex flex-wrap justify-end gap-2">
                    <button
                      type="button"
                      disabled={
                        disabled ||
                        busy ||
                        !recycleReady ||
                        editingId !== null
                      }
                      onClick={() =>
                        void changeRecycle(account.id, false)
                      }
                      className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-red-600 hover:bg-red-50 disabled:opacity-40"
                    >
                      <Trash2 size={15} />
                      {rt.remove}
                    </button>
                    <button
                      type="button"
                      disabled={
                        disabled ||
                        busy ||
                        editingId !== null
                      }
                      onClick={() =>
                        toggleArchive(account)
                      }
                      className={`flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium disabled:opacity-40 ${
                        account.is_archived
                          ? "text-[#174D3B] hover:bg-[#EDF2EB]"
                          : "text-red-600 hover:bg-red-50"
                      }`}
                    >
                      {account.is_archived ? (
                        <RotateCcw size={15} />
                      ) : (
                        <Archive size={15} />
                      )}

                      {account.is_archived
                        ? t.restore
                        : t.archive}
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>

          <p className="rounded-xl bg-[#F7F8F3] p-3 text-xs leading-relaxed text-[#78877D]">
            {t.help}
          </p>
        </div>
      </dialog>
    </>
  );
}
