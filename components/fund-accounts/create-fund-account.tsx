"use client";

import { useRef, useState } from "react";

import {
  Plus,
  X,
  Search,
  Check,
  Wallet,
  Banknote,
  CreditCard,
  Smartphone,
  Landmark,
  QrCode,
  Pencil,
  Coins,
  LoaderCircle,
} from "lucide-react";

import { useLanguage } from "@/lib/language";

import {
  FUND_ACCOUNT_TYPES,
  getFundAccountLabel,
  isValidFundAccountName,
  type FundAccount,
  type FundAccountType,
  type FundAccountScope,
} from "@/lib/fund-accounts/config";

import {
  createFundAccount,
} from "@/lib/fund-accounts/api";

import {
  getMalaysiaDate,
} from "@/lib/transactions/config";

const translations = {
  en: {
    title: "Add Fund Account",
    description: "Choose an account or create your own.",
    search: "Search accounts...",
    name: "Account name",
    placeholder: "Enter account name",
    duration: "Account duration",
    temporary: "Selected date only",
    temporaryHelp: "Available on the selected date only.",
    permanent: "Keep permanently",
    permanentHelp: "Automatically available every day.",
    date: "Selected date",
    cancel: "Cancel",
    save: "Create account",
    saving: "Creating...",
    invalid: "Please enter a valid account name.",
    duplicate: "This account name already exists. Open Manage Fund Accounts to check existing or archived accounts.",
    limit: "Account limit reached.",
    settled: "This date has already been settled.",
    failed: "Unable to create account. Please refresh before trying again.",
    noResults: "No matching accounts.",
  },

  zh: {
    title: "新增资金账户",
    description: "选择常用账户，或创建自己的账户。",
    search: "搜索账户名称...",
    name: "账户名称",
    placeholder: "输入账户名称",
    duration: "使用期限",
    temporary: "仅限所选日期",
    temporaryHelp: "仅在所选日期使用，保留历史记录。",
    permanent: "长期保留",
    permanentHelp: "每天自动显示，无需重新添加。",
    date: "所选日期",
    cancel: "取消",
    save: "确认新增",
    saving: "正在新增...",
    invalid: "请输入有效的账户名称。",
    duplicate: "相同名称的账户已经存在。请进入管理资金账户，检查已有账户或恢复已停用账户。",
    limit: "已达到资金账户数量限制。",
    settled: "该日期已经结算。",
    failed: "无法新增账户，请刷新后再尝试。",
    noResults: "没有符合条件的账户。",
  },

  ms: {
    title: "Tambah Akaun Dana",
    description: "Pilih akaun atau cipta akaun sendiri.",
    search: "Cari akaun...",
    name: "Nama akaun",
    placeholder: "Masukkan nama akaun",
    duration: "Tempoh penggunaan",
    temporary: "Tarikh dipilih sahaja",
    temporaryHelp: "Hanya tersedia pada tarikh dipilih.",
    permanent: "Kekal",
    permanentHelp: "Tersedia secara automatik setiap hari.",
    date: "Tarikh dipilih",
    cancel: "Batal",
    save: "Cipta akaun",
    saving: "Sedang mencipta...",
    invalid: "Sila masukkan nama akaun yang sah.",
    duplicate: "Nama akaun ini sudah wujud. Semak akaun sedia ada atau pulihkan akaun diarkibkan melalui Urus Akaun Dana.",
    limit: "Had bilangan akaun telah dicapai.",
    settled: "Tarikh ini telah ditutup.",
    failed: "Gagal mencipta akaun. Muat semula sebelum mencuba lagi.",
    noResults: "Tiada akaun sepadan.",
  },
};

function AccountIcon({
  type,
}: {
  type: FundAccountType;
}) {
  const props = {
    size: 20,
    className: "shrink-0",
  };

  switch (type) {
    case "custom":
      return <Pencil {...props} />;

    case "cash":
      return <Banknote {...props} />;

    case "card":
      return <CreditCard {...props} />;

    case "tng":
      return <Smartphone {...props} />;

    case "duitnow":
      return <QrCode {...props} />;

    case "petty_cash":
      return <Coins {...props} />;

    case "grabpay":
    case "boost":
    case "shopeepay":
      return <Wallet {...props} />;

    default:
      return <Landmark {...props} />;
  }
}

interface Props {
  bookId: string;
  date: string;
  disabled?: boolean;
  onCreated: (account: FundAccount) => void;
}

export default function CreateFundAccount({
  bookId,
  date,
  disabled = false,
  onCreated,
}: Props) {
  const { language } = useLanguage();

  const t = translations[language];

  const dialogRef =
    useRef<HTMLDialogElement>(null);

  const submitting = useRef(false);

  const [selected, setSelected] =
    useState<FundAccountType>("custom");

  const [name, setName] = useState("");

  const [search, setSearch] = useState("");

  const [scope, setScope] =
    useState<FundAccountScope>("temporary");

  const [busy, setBusy] = useState(false);

  const [error, setError] = useState("");

  const [formDate, setFormDate] =
    useState(date);

  const normalizedSearch =
    search.trim().toLowerCase();

  const filteredTypes =
    FUND_ACCOUNT_TYPES.filter((type) => {
      if (type === "custom") {
        return true;
      }

      return (
        getFundAccountLabel(type, language)
          .toLowerCase()
          .includes(normalizedSearch) ||
        getFundAccountLabel(type, "en")
          .toLowerCase()
          .includes(normalizedSearch) ||
        getFundAccountLabel(type, "zh")
          .toLowerCase()
          .includes(normalizedSearch) ||
        getFundAccountLabel(type, "ms")
          .toLowerCase()
          .includes(normalizedSearch)
      );
    });

  function openDialog() {
    if (disabled || submitting.current) {
      return;
    }

    setSelected("custom");
    setName("");
    setSearch("");
    setScope(
      date > getMalaysiaDate()
        ? "permanent"
        : "temporary"
    );
    setFormDate(date);
    setError("");

    dialogRef.current?.showModal();
  }

  function closeDialog() {
    if (submitting.current) {
      return;
    }

    dialogRef.current?.close();
  }

  function selectType(type: FundAccountType) {
    if (submitting.current) {
      return;
    }

    setSelected(type);

    setName(
      type === "custom"
        ? ""
        : getFundAccountLabel(type, language)
    );

    setError("");
  }

  async function handleCreate(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (disabled || submitting.current) {
      return;
    }

    if (!isValidFundAccountName(name)) {
      setError("invalid");
      return;
    }

    submitting.current = true;
    setBusy(true);
    setError("");

    try {
      const account = await createFundAccount({
        book_id: bookId,
        name: name.trim(),
        account_type: selected,
        account_scope: scope,
        active_date:
          scope === "temporary"
            ? formDate
            : null,
      });

      dialogRef.current?.close();

      onCreated(account);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "";

      switch (message) {
        case "FUND_ACCOUNT_NAME_EXISTS":
          setError("duplicate");
          break;

        case "FUND_ACCOUNT_LIMIT":
          setError("limit");
          break;

        case "ACCOUNTING_DATE_SETTLED":
          setError("settled");
          break;

        case "INVALID_ACCOUNT_NAME":
          setError("invalid");
          break;

        default:
          setError("failed");
      }
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={openDialog}
        disabled={disabled || busy}
        className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-[#A9C1B1] bg-white px-4 py-3 font-semibold text-[#174D3B] transition hover:bg-[#EDF2EB] disabled:cursor-not-allowed disabled:opacity-50"
      >
        <Plus size={20} />

        {t.title}
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby="create-fund-account-title"
        onCancel={(event) => {
          event.preventDefault();
          closeDialog();
        }}
        className="fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-2xl bg-white p-5 text-[#173D30] shadow-2xl backdrop:bg-black/40 sm:p-7"
      >
        <form
          onSubmit={handleCreate}
          aria-busy={busy}
          className="space-y-5"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2
                id="create-fund-account-title"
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
              aria-label={t.cancel}
              onClick={closeDialog}
              disabled={busy}
              className="rounded-lg p-2 hover:bg-[#EDF2EB] disabled:opacity-40"
            >
              <X size={22} />
            </button>
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-[#DDE5DB] px-3">
            <Search
              size={19}
              className="text-[#78877D]"
            />

            <input
              type="search"
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              disabled={busy}
              placeholder={t.search}
              aria-label={t.search}
              className="h-12 w-full bg-transparent text-sm outline-none"
            />
          </div>

          <div className="max-h-64 space-y-2 overflow-y-auto pr-1">
            {filteredTypes.map((type) => (
              <button
                key={type}
                type="button"
                disabled={busy}
                aria-pressed={selected === type}
                onClick={() => selectType(type)}
                className={`flex w-full items-center gap-3 rounded-xl border p-3 text-left text-sm transition disabled:opacity-50 ${
                  selected === type
                    ? "border-[#174D3B] bg-[#EDF2EB]"
                    : "border-[#E4E9E1] bg-white hover:bg-[#F7F8F3]"
                }`}
              >
                <AccountIcon type={type} />

                <span className="flex-1 font-medium">
                  {getFundAccountLabel(
                    type,
                    language
                  )}
                </span>

                {selected === type && (
                  <Check
                    size={19}
                    className="text-[#174D3B]"
                  />
                )}
              </button>
            ))}

            {filteredTypes.length === 1 &&
              normalizedSearch && (
                <p className="py-2 text-center text-sm text-[#78877D]">
                  {t.noResults}
                </p>
              )}
          </div>

          <label className="block">
            <span className="mb-2 block text-sm font-semibold">
              {t.name} <span className="text-red-600" aria-hidden="true">*</span>
            </span>

            <input
              aria-required={true}
              required
              type="text"
              value={name}
              maxLength={100}
              disabled={busy}
              onChange={(event) => {
                setName(event.target.value);
                setError("");
              }}
              placeholder={t.placeholder}
              className="h-12 w-full rounded-xl border border-[#DDE5DB] px-4 outline-none focus:border-[#174D3B]"
            />
          </label>

          <fieldset
            disabled={busy}
            className="space-y-2"
          >
            <legend className="mb-2 text-sm font-semibold">
              {t.duration}
            </legend>

            <label
              className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 ${
                scope === "temporary"
                  ? "border-[#174D3B] bg-[#EDF2EB]"
                  : "border-[#DDE5DB]"
              }`}
            >
              <input
                type="radio"
                name="fund-account-scope"
                checked={scope === "temporary"}
                disabled={
                  formDate > getMalaysiaDate()
                }
                onChange={() =>
                  setScope("temporary")
                }
                className="mt-1 accent-[#174D3B]"
              />

              <span>
                <span className="block text-sm font-semibold">
                  {t.temporary}
                </span>

                <span className="mt-1 block text-xs text-[#78877D]">
                  {t.temporaryHelp}
                </span>

                {scope === "temporary" && (
                  <span className="mt-2 block text-xs font-medium">
                    {t.date}: {formDate}
                  </span>
                )}
              </span>
            </label>

            <label
              className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 ${
                scope === "permanent"
                  ? "border-[#174D3B] bg-[#EDF2EB]"
                  : "border-[#DDE5DB]"
              }`}
            >
              <input
                type="radio"
                name="fund-account-scope"
                checked={scope === "permanent"}
                onChange={() =>
                  setScope("permanent")
                }
                className="mt-1 accent-[#174D3B]"
              />

              <span>
                <span className="block text-sm font-semibold">
                  {t.permanent}
                </span>

                <span className="mt-1 block text-xs text-[#78877D]">
                  {t.permanentHelp}
                </span>
              </span>
            </label>
          </fieldset>

          {error && (
            <div
              role="alert"
              className="rounded-xl bg-red-50 p-3 text-sm text-red-700"
            >
              {t[error as keyof typeof t] ??
                t.failed}
            </div>
          )}

          <div className="flex gap-3">
            <button
              type="button"
              onClick={closeDialog}
              disabled={busy}
              className="rounded-xl border border-[#DDE5DB] px-5 py-3 text-sm font-semibold disabled:opacity-50"
            >
              {t.cancel}
            </button>

            <button
              type="submit"
              disabled={
                busy ||
                disabled ||
                !isValidFundAccountName(name)
              }
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#174D3B] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#123D2F] disabled:cursor-not-allowed disabled:opacity-50"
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
