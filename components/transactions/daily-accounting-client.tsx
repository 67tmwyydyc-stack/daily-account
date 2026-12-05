"use client";

import DailySettlementPanel from "@/components/settlements/daily-settlement-panel";

import {
  getDailySettlement,
  settleAccountDay,
  reopenAccountDay,
  type DailySettlement,
} from "@/lib/settlements/api";

import {
  useEffect,
  useRef,
  useState,
} from "react";

import {
  Plus,
  ArrowDownLeft,
  ArrowUpRight,
  CalendarDays,
  Pencil,
  Trash2,
  Receipt,
  LoaderCircle,
  RefreshCw,
  Paperclip,
  X,
} from "lucide-react";

import { useLanguage } from "@/lib/language";

import {
  getMalaysiaDate,
  formatMoney,
  calculateTransactionTotals,
  parseAmountToCents,
  getTransactionCategories,
  isValidTransactionDate,
  isValidTransactionTitle,
  type AccountTransaction,
  type TransactionType,
} from "@/lib/transactions/config";

import {
  getTransactions,
  createTransaction,
  updateTransaction,
  deleteTransaction,
} from "@/lib/transactions/api";

const translations = {
  en: {
    title: "Daily Accounting",
    today: "Today",
    date: "Accounting Date",
    income: "Total Income",
    expense: "Total Cost",
    net: "Net Income",
    addIncome: "Add Income",
    addExpense: "Add Expense",
    transactions: "Transactions",
    empty: "No transactions for this date.",
    amount: "Amount (RM)",
    name: "Description (optional)",
    category: "Category",
    notes: "Notes (optional)",
    save: "Save",
    cancel: "Cancel",
    edit: "Edit Transaction",
    remove: "Delete",
    confirmDelete: "Delete this transaction?",
    invalid: "Please enter a valid amount and check the description length.",
    error: "Operation failed. Please try again.",
    loading: "Loading transactions...",
    saving: "Saving...",
    refresh: "Refresh",
    attachments: "Receipt Attachments",
    attachmentHint: "Photo and PDF uploads coming soon.",
  },
  zh: {
    title: "每日记账",
    today: "今天",
    date: "记账日期",
    income: "总收入",
    expense: "总开销",
    net: "净收入",
    addIncome: "添加收入",
    addExpense: "添加开销",
    transactions: "交易记录",
    empty: "当天暂无交易记录。",
    amount: "金额 (RM)",
    name: "交易名称（选填）",
    category: "分类",
    notes: "备注（选填）",
    save: "保存",
    cancel: "取消",
    edit: "编辑交易",
    remove: "删除",
    confirmDelete: "确定删除这笔交易？",
    invalid: "请输入有效金额，并检查交易名称长度。",
    error: "操作失败，请重试。",
    loading: "正在读取交易...",
    saving: "正在保存...",
    refresh: "刷新",
    attachments: "账单附件",
    attachmentHint: "照片及 PDF 上传功能即将开放。",
  },
  ms: {
    title: "Akaun Harian",
    today: "Hari Ini",
    date: "Tarikh Akaun",
    income: "Jumlah Pendapatan",
    expense: "Jumlah Kos",
    net: "Pendapatan Bersih",
    addIncome: "Tambah Pendapatan",
    addExpense: "Tambah Perbelanjaan",
    transactions: "Transaksi",
    empty: "Tiada transaksi pada tarikh ini.",
    amount: "Amaun (RM)",
    name: "Keterangan (pilihan)",
    category: "Kategori",
    notes: "Nota (pilihan)",
    save: "Simpan",
    cancel: "Batal",
    edit: "Edit Transaksi",
    remove: "Padam",
    confirmDelete: "Padam transaksi ini?",
    invalid: "Masukkan amaun yang sah dan semak panjang keterangan.",
    error: "Operasi gagal. Sila cuba lagi.",
    loading: "Memuatkan transaksi...",
    saving: "Sedang menyimpan...",
    refresh: "Muat Semula",
    attachments: "Lampiran Resit",
    attachmentHint: "Muat naik foto dan PDF akan datang.",
  },
};

const categoryLabels: Record<
  string,
  Record<"en" | "zh" | "ms", string>
> = {
  sales: {
    en: "Sales",
    zh: "营业额",
    ms: "Jualan",
  },
  salary: {
    en: "Salary",
    zh: "薪水",
    ms: "Gaji",
  },
  service: {
    en: "Service",
    zh: "服务收入",
    ms: "Perkhidmatan",
  },
  commission: {
    en: "Commission",
    zh: "佣金",
    ms: "Komisen",
  },
  refund: {
    en: "Refund",
    zh: "退款",
    ms: "Bayaran Balik",
  },
  ingredients: {
    en: "Ingredients",
    zh: "食材",
    ms: "Bahan Mentah",
  },
  beverages: {
    en: "Beverages",
    zh: "饮料",
    ms: "Minuman",
  },
  supplies: {
    en: "Supplies",
    zh: "消耗用品",
    ms: "Bekalan",
  },
  rent: {
    en: "Rent",
    zh: "租金",
    ms: "Sewa",
  },
  utilities: {
    en: "Utilities",
    zh: "水电费",
    ms: "Utiliti",
  },
  water: {
    en: "Water Bill",
    zh: "水费",
    ms: "Bil Air",
  },
  electricity: {
    en: "Electricity Bill",
    zh: "电费",
    ms: "Bil Elektrik",
  },
  internet: {
    en: "Internet Bill",
    zh: "网络费",
    ms: "Bil Internet",
  },
  transport: {
    en: "Transport",
    zh: "交通",
    ms: "Pengangkutan",
  },
  maintenance: {
    en: "Maintenance",
    zh: "维修",
    ms: "Penyelenggaraan",
  },
  equipment: {
    en: "Equipment",
    zh: "设备",
    ms: "Peralatan",
  },
  marketing: {
    en: "Marketing",
    zh: "广告宣传",
    ms: "Pemasaran",
  },
  food: {
    en: "Food",
    zh: "餐饮",
    ms: "Makanan",
  },
  shopping: {
    en: "Shopping",
    zh: "购物",
    ms: "Membeli-belah",
  },
  medical: {
    en: "Medical",
    zh: "医疗",
    ms: "Perubatan",
  },
  education: {
    en: "Education",
    zh: "教育",
    ms: "Pendidikan",
  },
  other: {
    en: "Other",
    zh: "其他",
    ms: "Lain-lain",
  },
};

type TransactionForm = {
  transaction_type: TransactionType;
  amount: string;
  title: string;
  category: string;
  notes: string;
};

function emptyForm(
  type: TransactionType
): TransactionForm {
  return {
    transaction_type: type,
    amount: "",
    title: "",
    category: "other",
    notes: "",
  };
}

export default function DailyAccountingClient({
  bookId,
  initialDate,
}: {
  bookId: string;
  initialDate: string;
}) {
  const { language } = useLanguage();
  const t = translations[language];

  const [date, setDate] = useState(initialDate);

  const [settlement, setSettlement] =
    useState<DailySettlement | null>(null);

  const [settlementLoadedDate, setSettlementLoadedDate] =
    useState<string | null>(null);

  const isSettled = settlement?.status === "settled";

  const settlementReady =
    settlementLoadedDate === date;

  const [transactions, setTransactions] =
    useState<AccountTransaction[]>([]);

  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [reload, setReload] = useState(0);

  const [busy, setBusy] = useState(false);
  const [editorOpen, setEditorOpen] = useState(false);

  const [editingId, setEditingId] =
    useState<string | null>(null);

  const [message, setMessage] =
    useState<"invalid" | "error" | null>(null);

  const [form, setForm] =
    useState<TransactionForm>(emptyForm("income"));

  const operation = useRef(false);

  const dialogRef =
    useRef<HTMLDialogElement>(null);

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const [data, settlementData] = await Promise.all([
          getTransactions(bookId, date),
          getDailySettlement(bookId, date),
        ]);

        if (!active) return;

        setTransactions(data);
        setSettlement(settlementData);
        setSettlementLoadedDate(date);
        setLoadFailed(false);
      } catch {
        if (!active) return;

        setTransactions([]);
        setLoadFailed(true);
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
  }, [bookId, date, reload]);

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) return;

    if (editorOpen && !dialog.open) {
      dialog.showModal();
    }

    if (!editorOpen && dialog.open) {
      dialog.close();
    }
  }, [editorOpen]);

  let totals = {
    totalIncome: 0,
    totalExpense: 0,
    netIncome: 0,
    transactionCount: 0,
  };

  let totalsFailed = false;

  try {
    totals = calculateTransactionTotals(transactions);
  } catch {
    totalsFailed = true;
  }

  function changeDate(value: string) {
    if (
      operation.current ||
      !isValidTransactionDate(value) ||
      value === date
    ) {
      return;
    }

    setLoading(true);
    setTransactions([]);
    setLoadFailed(false);
    setMessage(null);
    setDate(value);
  }

  function refresh() {
    if (operation.current) return;

    setLoading(true);
    setMessage(null);
    setReload((value) => value + 1);
  }

  function openCreate(type: TransactionType) {
    if (
      operation.current ||
      loading ||
      loadFailed ||
      totalsFailed
    ) {
      return;
    }

    setEditingId(null);
    setForm(emptyForm(type));
    setMessage(null);
    setEditorOpen(true);
  }

  function openEdit(
    transaction: AccountTransaction
  ) {
    if (isSettled || !settlementReady || loading || loadFailed) return;
    if (operation.current) return;

    setEditingId(transaction.id);

    setForm({
      transaction_type:
        transaction.transaction_type,
      amount: Number(transaction.amount).toFixed(2),
      title: transaction.title,
      category: transaction.category,
      notes: transaction.notes,
    });

    setMessage(null);
    setEditorOpen(true);
  }

  function closeEditor() {
    if (operation.current) return;

    setEditorOpen(false);
    setMessage(null);
  }

  async function saveTransaction() {
    if (isSettled || !settlementReady || loading || loadFailed) return;
    if (operation.current) return;

    const cents = parseAmountToCents(form.amount);

    if (
      cents === null ||
      !isValidTransactionTitle(form.title)
    ) {
      setMessage("invalid");
      return;
    }

    operation.current = true;
    setBusy(true);
    setMessage(null);

    try {
      const input = {
        transaction_type: form.transaction_type,
        amount: cents / 100,
        title: form.title.trim(),
        category: form.category,
        notes: form.notes,
        transaction_date: date,
      };

      if (editingId) {
        const updated = await updateTransaction(
          bookId,
          editingId,
          input
        );

        setTransactions((current) =>
          current.map((transaction) =>
            transaction.id === updated.id
              ? updated
              : transaction
          )
        );
      } else {
        const created = await createTransaction({
          ...input,
          book_id: bookId,
        });

        setTransactions((current) => [
          created,
          ...current,
        ]);
      }

      setEditorOpen(false);
    } catch {
      setMessage("error");
    } finally {
      operation.current = false;
      setBusy(false);
    }
  }

  async function removeTransaction(
    transaction: AccountTransaction
  ) {
    if (isSettled || !settlementReady || loading || loadFailed) return;
    if (
      operation.current ||
      !window.confirm(t.confirmDelete)
    ) {
      return;
    }

    operation.current = true;
    setBusy(true);
    setMessage(null);

    try {
      await deleteTransaction(
        bookId,
        transaction.id
      );

      setTransactions((current) =>
        current.filter(
          (item) => item.id !== transaction.id
        )
      );
    } catch {
      setMessage("error");
    } finally {
      operation.current = false;
      setBusy(false);
    }
  }

  const inputClass =
    "h-12 w-full rounded-xl border border-[#DDE5DB] bg-white px-4 text-sm outline-none focus:border-[#51856A] focus:ring-2 focus:ring-[#51856A]/15";

  const settlementUnavailable =
    loading ||
    loadFailed ||
    totalsFailed ||
    !settlementReady;

  const unavailable =
    settlementUnavailable || isSettled;

  async function handleSettlement() {
    if (
      operation.current ||
      settlementUnavailable ||
      isSettled ||
      editorOpen
    ) {
      throw new Error("SETTLEMENT_NOT_AVAILABLE");
    }

    operation.current = true;
    setBusy(true);

    try {
      const result = await settleAccountDay(
        bookId,
        date
      );

      setSettlement(result);
    } finally {
      setSettlementLoadedDate(null);
      setLoading(true);
      setReload((value) => value + 1);
      operation.current = false;
      setBusy(false);
    }
  }

  async function handleReopen(reason: string) {
    if (
      operation.current ||
      settlementUnavailable ||
      !isSettled ||
      editorOpen
    ) {
      throw new Error("REOPEN_NOT_AVAILABLE");
    }

    operation.current = true;
    setBusy(true);

    try {
      const result = await reopenAccountDay(
        bookId,
        date,
        reason
      );

      setSettlement(result);
    } finally {
      setSettlementLoadedDate(null);
      setLoading(true);
      setReload((value) => value + 1);
      operation.current = false;
      setBusy(false);
    }
  }

  const summary = [
    {
      label: t.income,
      amount: totals.totalIncome,
      color: "text-green-700",
    },
    {
      label: t.expense,
      amount: totals.totalExpense,
      color: "text-red-600",
    },
    {
      label: t.net,
      amount: totals.netIncome,
      color:
        totals.netIncome < 0
          ? "text-red-600"
          : "text-[#174D3B]",
    },
  ];

  return (
    <section className="mt-8 space-y-5">

      {/* Date and heading */}

      <div className="flex flex-wrap items-center justify-between gap-4">

        <h2 className="text-2xl font-bold">
          {t.title}
        </h2>

        <div className="flex flex-wrap items-center gap-2">

          <CalendarDays
            size={20}
            className="text-[#68786F]"
          />

          <input
            type="date"
            aria-label={t.date}
            value={date}
            disabled={busy || isSettled || !settlementReady || loading || loadFailed}
            onChange={(event) =>
              changeDate(event.target.value)
            }
            className="h-11 rounded-xl border border-[#DDE5DB] bg-white px-3 text-sm"
          />

          <button
            type="button"
            disabled={busy || isSettled || !settlementReady || loading || loadFailed}
            onClick={() =>
              changeDate(getMalaysiaDate())
            }
            className="h-11 rounded-xl border border-[#DDE5DB] bg-white px-4 text-sm font-semibold"
          >
            {t.today}
          </button>

          <button
            type="button"
            disabled={busy || loading}
            aria-label={t.refresh}
            title={t.refresh}
            onClick={refresh}
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#DDE5DB] bg-white disabled:opacity-40"
          >
            <RefreshCw
              size={18}
              className={loading ? "animate-spin" : ""}
            />
          </button>

        </div>

      </div>

      {/* Financial summary */}

      <div className="grid gap-3 sm:grid-cols-3">

        {summary.map((item) => (
          <div
            key={item.label}
            className="min-w-0 rounded-2xl border border-[#DDE5DB] bg-white p-5"
          >

            <p className="text-sm text-[#68786F]">
              {item.label}
            </p>

            <p
              className={`mt-3 break-words text-2xl font-bold tabular-nums ${item.color}`}
            >
              {unavailable
                ? "—"
                : formatMoney(item.amount)}
            </p>

          </div>
        ))}

      </div>

      {/* Add income and expense */}

      <div className="grid grid-cols-2 gap-3">

        <button
          type="button"
          disabled={busy || unavailable}
          onClick={() => openCreate("income")}
          className="flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#174D3B] px-3 py-3 text-sm font-semibold text-white hover:bg-[#21664E] disabled:opacity-50"
        >
          <Plus size={20} />
          {t.addIncome}
        </button>

        <button
          type="button"
          disabled={busy || unavailable}
          onClick={() => openCreate("expense")}
          className="flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#B85E58] px-3 py-3 text-sm font-semibold text-white hover:bg-[#A34D48] disabled:opacity-50"
        >
          <Plus size={20} />
          {t.addExpense}
        </button>

      </div>

      {/* Errors */}

      {(loadFailed ||
        totalsFailed ||
        (message && !editorOpen)) && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          {t.error}
        </div>
      )}

      {/* Transaction list */}

      <div className="rounded-2xl border border-[#DDE5DB] bg-white p-4 sm:p-6">

        <div className="flex items-center justify-between gap-3">

          <h3 className="text-lg font-bold">
            {t.transactions}
          </h3>

          {!unavailable && (
            <span className="rounded-full bg-[#EDF2EB] px-3 py-1 text-sm">
              {totals.transactionCount}
            </span>
          )}

        </div>

        {loading ? (
          <div
            role="status"
            className="flex flex-col items-center gap-3 py-14 text-sm text-[#68786F]"
          >
            <LoaderCircle
              size={28}
              className="animate-spin"
            />
            {t.loading}
          </div>
        ) : loadFailed ? null : transactions.length === 0 ? (
          <div className="py-14 text-center">

            <Receipt
              size={40}
              className="mx-auto text-[#819187]"
            />

            <p className="mt-4 text-sm text-[#68786F]">
              {t.empty}
            </p>

          </div>
        ) : (
          <div className="mt-4 divide-y divide-[#EDF2EB]">

            {transactions.map((transaction) => {
              const income =
                transaction.transaction_type === "income";

              return (
                <article
                  key={transaction.id}
                  className="flex flex-wrap items-center gap-3 py-4"
                >

                  <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                      income
                        ? "bg-green-50 text-green-700"
                        : "bg-red-50 text-red-600"
                    }`}
                  >
                    {income ? (
                      <ArrowDownLeft size={22} />
                    ) : (
                      <ArrowUpRight size={22} />
                    )}
                  </div>

                  <div className="min-w-0 flex-1 basis-32">

                    <p className="break-words font-semibold">
                      {transaction.title.trim() ||
                        categoryLabels[transaction.category]?.[language] ||
                        transaction.category}
                    </p>

                    <p className="mt-1 text-xs text-[#68786F]">
                      {categoryLabels[
                        transaction.category
                      ]?.[language] ??
                        transaction.category}
                    </p>

                    {transaction.notes && (
                      <p className="mt-1 whitespace-pre-wrap break-words text-xs text-[#68786F]">
                        {transaction.notes}
                      </p>
                    )}

                  </div>

                  <p
                    className={`break-all font-bold tabular-nums ${
                      income
                        ? "text-green-700"
                        : "text-red-600"
                    }`}
                  >
                    {income ? "+" : "-"}{" "}
                    {formatMoney(
                      Number(transaction.amount)
                    )}
                  </p>

                  <div className="flex items-center gap-1">

                    <button
                      type="button"
                      disabled={busy || isSettled || !settlementReady || loading || loadFailed}
                      aria-label={t.edit}
                      title={t.edit}
                      onClick={() =>
                        openEdit(transaction)
                      }
                      className="flex h-9 w-9 items-center justify-center rounded-lg text-[#68786F] hover:bg-[#EDF2EB] disabled:opacity-40"
                    >
                      <Pencil size={17} />
                    </button>

                    <button
                      type="button"
                      disabled={busy || isSettled || !settlementReady || loading || loadFailed}
                      aria-label={t.remove}
                      title={t.remove}
                      onClick={() =>
                        removeTransaction(transaction)
                      }
                      className="flex h-9 w-9 items-center justify-center rounded-lg text-red-500 hover:bg-red-50 disabled:opacity-40"
                    >
                      <Trash2 size={17} />
                    </button>

                  </div>

                </article>
              );
            })}

          </div>
        )}

      </div>

      <DailySettlementPanel
        key={`${bookId}:${date}:${reload}`}
        date={date}
        settlement={settlement}
        totals={totals}
        loading={loading}
        unavailable={settlementUnavailable}
        busy={busy || editorOpen}
        onSettle={handleSettlement}
        onReopen={handleReopen}
      />

      {/* Transaction editor */}

      <dialog
        ref={dialogRef}
        aria-labelledby="transaction-editor-title"
        onCancel={(event) => {
          event.preventDefault();
          closeEditor();
        }}
        className="fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-2xl bg-white p-5 text-[#173D30] shadow-2xl backdrop:bg-black/40 sm:p-7"
      >

        <div className="flex items-center justify-between gap-3">

          <h3
            id="transaction-editor-title"
            className="text-xl font-bold"
          >
            {editingId
              ? t.edit
              : form.transaction_type === "income"
                ? t.addIncome
                : t.addExpense}
          </h3>

          <button
            type="button"
            disabled={busy || isSettled || !settlementReady || loading || loadFailed}
            aria-label={t.cancel}
            onClick={closeEditor}
            className="rounded-lg p-2 text-[#68786F]"
          >
            <X size={22} />
          </button>

        </div>

        <p className="mt-2 text-sm text-[#68786F]">
          {date}
        </p>

        <form
          noValidate
          className="mt-6"
          onSubmit={(event) => {
            event.preventDefault();
            void saveTransaction();
          }}
        >

          <fieldset
            disabled={busy || isSettled || !settlementReady || loading || loadFailed}
            className="min-w-0 space-y-5"
          >

            <div>

              <label
                htmlFor="transaction-amount"
                className="mb-2 block text-sm font-semibold"
              >
                {t.amount}
              </label>

              <input
                id="transaction-amount"
                type="text"
                inputMode="decimal"
                placeholder="0.00"
                maxLength={12}
                value={form.amount}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    amount: event.target.value,
                  }))
                }
                className="h-16 w-full rounded-xl border border-[#DDE5DB] px-4 text-3xl font-bold outline-none focus:border-[#51856A]"
              />

            </div>

            <div>

              <label
                htmlFor="transaction-name"
                className="mb-2 block text-sm font-semibold"
              >
                {t.name}
              </label>

              <input
                id="transaction-name"
                maxLength={150}
                value={form.title}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    title: event.target.value,
                  }))
                }
                className={inputClass}
              />

            </div>

            <div>

              <label
                htmlFor="transaction-category"
                className="mb-2 block text-sm font-semibold"
              >
                {t.category}
              </label>

              <select
                id="transaction-category"
                value={form.category}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    category: event.target.value,
                  }))
                }
                className={inputClass}
              >

                {getTransactionCategories(
                  form.transaction_type
                ).map((category) => (
                  <option
                    key={category}
                    value={category}
                  >
                    {categoryLabels[category]?.[
                      language
                    ] ?? category}
                  </option>
                ))}

              </select>

            </div>

            <div>

              <label
                htmlFor="transaction-notes"
                className="mb-2 block text-sm font-semibold"
              >
                {t.notes}
              </label>

              <textarea
                id="transaction-notes"
                rows={3}
                maxLength={2000}
                value={form.notes}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    notes: event.target.value,
                  }))
                }
                className="w-full resize-y rounded-xl border border-[#DDE5DB] p-3 text-sm outline-none focus:border-[#51856A]"
              />

            </div>

            {/* Reserved attachment section */}

            <div className="rounded-xl border border-dashed border-[#CBD8CC] bg-[#F7F8F3] p-4">

              <div className="flex items-center gap-2 text-sm font-semibold">

                <Paperclip size={18} />
                {t.attachments}

              </div>

              <p className="mt-2 text-xs text-[#68786F]">
                {t.attachmentHint}
              </p>

            </div>

            {message && (
              <p
                role="alert"
                className="rounded-xl bg-red-50 p-3 text-sm text-red-700"
              >
                {t[message]}
              </p>
            )}

            <div className="flex gap-3 border-t border-[#DDE5DB] pt-5">

              <button
                type="button"
                onClick={closeEditor}
                className="h-12 flex-1 rounded-xl border border-[#DDE5DB] font-semibold"
              >
                {t.cancel}
              </button>

              <button
                type="submit"
                className="flex h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-[#174D3B] font-semibold text-white disabled:opacity-50"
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

          </fieldset>

        </form>

      </dialog>

    </section>
  );
}