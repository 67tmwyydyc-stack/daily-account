"use client";

import DailySettlementPanel from "@/components/settlements/daily-settlement-panel";

import {
  getDailySettlement,
  getBookDayStatus,
  type BookDayStatus,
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
import { createClient } from "@/lib/supabase/client";
import AttachmentPanel from "@/components/attachments/attachment-panel";

import {
  getMalaysiaDate,
  formatMoney,
  calculateTransactionTotals,
  parseAmountToCents,
  getTransactionCategories,
  isValidTransactionDate,
  isValidTransactionTitle,
  MAX_NOTES_LENGTH,
  type AccountTransaction,
  type TransactionType,
} from "@/lib/transactions/config";

import {
  getTransactions,
  createTransaction,
  recoverTransactionRequest,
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
    unconfirmed: "Save outcome unknown. Close and refresh to check the record before retrying.",
    invalid: "Please enter a valid amount and check the description length.",
    error: "Operation failed. Please try again.",
    loading: "Loading transactions...",
    saving: "Saving...",
    refresh: "Refresh",
    attachments: "Receipt Attachments",
    attachmentHint: "Save the transaction, then select the paperclip icon to manage attachments.",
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
    unconfirmed: "\u4fdd\u5b58\u7ed3\u679c\u672a\u786e\u8ba4\u3002\u8bf7\u5173\u95ed\u5e76\u5237\u65b0\uff0c\u6838\u5bf9\u8bb0\u5f55\u540e\u518d\u91cd\u8bd5\u3002",
    invalid: "请输入有效金额，并检查交易名称长度。",
    error: "操作失败，请重试。",
    loading: "正在读取交易...",
    saving: "正在保存...",
    refresh: "刷新",
    attachments: "账单附件",
    attachmentHint: "\u8BF7\u5148\u4FDD\u5B58\u4EA4\u6613\uFF0C\u518D\u70B9\u51FB\u56DE\u5F62\u9488\u56FE\u6807\u7BA1\u7406\u9644\u4EF6\u3002",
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
    unconfirmed: "Status simpanan belum disahkan. Tutup dan muat semula untuk menyemak rekod sebelum mencuba lagi.",
    invalid: "Masukkan amaun yang sah dan semak panjang keterangan.",
    error: "Operasi gagal. Sila cuba lagi.",
    loading: "Memuatkan transaksi...",
    saving: "Sedang menyimpan...",
    refresh: "Muat Semula",
    attachments: "Lampiran Resit",
    attachmentHint: "Simpan transaksi dahulu, kemudian pilih ikon klip kertas untuk mengurus lampiran.",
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

import {
  type FundAccount,
  getAvailableFundAccounts,
} from "@/lib/fund-accounts/config";

import {
  getFundAccounts,
} from "@/lib/fund-accounts/api";

import FundAccountSummary from "@/components/fund-accounts/fund-account-summary";

import FundAccountSnapshot from "@/components/fund-accounts/fund-account-snapshot";

import CreateFundTransfer from "@/components/fund-accounts/create-fund-transfer";

import FundTransferList from "@/components/fund-accounts/fund-transfer-list";

import {
  getFundAccountTransfers,
  type FundAccountTransfer,
} from "@/lib/fund-accounts/transfers";

const fundAccountTranslations = {
  en: {
    label: "Fund account",
    unclassified: "Unclassified",
    select: "Select a fund account",
    archived: "Archived",
    missing: "Unavailable account",
  },
  zh: {
    label: "资金账户",
    unclassified: "未分类账户",
    select: "请选择资金账户",
    archived: "已停用",
    missing: "无法读取账户",
  },
  ms: {
    label: "Akaun dana",
    unclassified: "Belum dikategorikan",
    select: "Pilih akaun dana",
    archived: "Diarkibkan",
    missing: "Akaun tidak tersedia",
  },
};

type TransactionForm = {
  fund_account_id: string;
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
    fund_account_id: "",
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
  role = "owner",
}: {
  bookId: string;
  initialDate: string;
  role?: "owner" | "manager" | "staff";
}) {
  const { language } = useLanguage();
  const t = translations[language];
  const fundText = fundAccountTranslations[language];

  const [date, setDate] = useState(initialDate);

  const [settlement, setSettlement] =
    useState<DailySettlement | null>(null);

  const [settlementLoadedDate, setSettlementLoadedDate] =
    useState<string | null>(null);

  const isStaff = role === "staff";
  const canManage = role === "owner" || role === "manager";

  const [staffStatus, setStaffStatus] =
    useState<BookDayStatus | null>(null);

  const isSettled = isStaff
    ? staffStatus === "settled"
    : settlement?.status === "settled";

  const settlementReady =
    settlementLoadedDate === date;

  const [transactions, setTransactions] =
    useState<AccountTransaction[]>([]);

  const [fundAccounts, setFundAccounts] =
    useState<FundAccount[]>([]);

  const [fundTransfers, setFundTransfers] =
    useState<FundAccountTransfer[]>([]);

  const transferBusyRef = useRef(false);

  const [transferBusy, setTransferBusy] =
    useState(false);

  function handleTransferBusyChange(
    value: boolean
  ) {
    transferBusyRef.current = value;
    setTransferBusy(value);
  }

  function handleTransferCreated(
    transfer: FundAccountTransfer
  ) {
    if (
      transfer.book_id !== bookId ||
      transfer.transfer_date !== date ||
      transfer.is_deleted
    ) {
      return;
    }

    setFundTransfers((current) => [
      transfer,
      ...current.filter(
        (item) => item.id !== transfer.id
      ),
    ]);
  }

  function handleTransferDeleted(
    transfer: FundAccountTransfer
  ) {
    if (
      transfer.book_id !== bookId ||
      transfer.transfer_date !== date ||
      !transfer.is_deleted
    ) {
      return;
    }

    setFundTransfers((current) =>
      current.filter(
        (item) => item.id !== transfer.id
      )
    );
  }

  const availableFundAccounts =
    getAvailableFundAccounts(fundAccounts, date);

  function handleFundAccountChanged(
    account: FundAccount
  ) {
    if (account.book_id !== bookId) return;

    setFundAccounts((current) => [
      ...current.filter(
        (item) => item.id !== account.id
      ),
      account,
    ]);
  }

  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [reload, setReload] = useState(0);

  const [busy, setBusy] = useState(false);
  const [editorOpen, setEditorOpen] = useState(false);

  const [attachmentId, setAttachmentId] =
    useState<string | null>(null);

  const attachmentDialogRef =
    useRef<HTMLDialogElement>(null);

  const attachmentBusyRef = useRef(false);

  const [attachmentBusy, setAttachmentBusy] =
    useState(false);

  useEffect(() => {
    const dialog = attachmentDialogRef.current;

    if (!dialog) return;

    if (attachmentId && !dialog.open) {
      dialog.showModal();
    }

    if (!attachmentId && dialog.open) {
      dialog.close();
    }
  }, [attachmentId]);

  function closeAttachments() {
    if (attachmentBusyRef.current) return;

    setAttachmentId(null);
  }

  const editVersion = useRef("");
  const [editingId, setEditingId] =
    useState<string | null>(null);

  const [message, setMessage] =
    useState<"invalid" | "unconfirmed" | "error" | null>(null);

  const [form, setForm] =
    useState<TransactionForm>(emptyForm("income"));

  const operation = useRef(false);
  const createRequestId = useRef<string | null>(null);
  const [requestActor, setRequestActor] = useState<string | null>(null);
  const pendingRequestKey = requestActor
    ? `daily-account:pending-create:${requestActor}:${bookId}`
    : null;
  const [pendingCreate, setPendingCreate] = useState(true);

  useEffect(() => {
    if (!pendingRequestKey) return;

    function handleStorage(event: StorageEvent) {
      if (
        event.key !== null &&
        event.key !== pendingRequestKey &&
        event.key !== `daily-account:pending-create:${bookId}`
      ) return;

      setPendingCreate(true);

      if (!operation.current) {
        setReload((value) => value + 1);
      }
    }

    window.addEventListener("storage", handleStorage);

    return () => {
      window.removeEventListener("storage", handleStorage);
    };
  }, [bookId, pendingRequestKey]);
  useEffect(() => {
    let active = true;
    let authRevision = 0;
    const supabase = createClient();

    async function identify() {
      const revision = authRevision;
      try {
        const { data, error } = await supabase.auth.getUser();
        if (!active || revision !== authRevision) return;
        setRequestActor(error ? null : data.user?.id ?? null);
      } catch {
        if (active && revision === authRevision) {
          setRequestActor(null);
        }
      }
    }

    const { data: subscription } =
      supabase.auth.onAuthStateChange((_event, session) => {
        authRevision++;
        if (!active) return;
        setRequestActor(session?.user.id ?? null);
      });

    void identify();

    return () => {
      active = false;
      subscription.subscription.unsubscribe();
    };
  }, []);


  useEffect(() => {
    let active = true;

    async function recover() {
      try {
        if (!pendingRequestKey) {
          if (active) setPendingCreate(true);
          return;
        }

        const legacyKey = `daily-account:pending-create:${bookId}`;
        const legacyRequest = localStorage.getItem(legacyKey);

        if (legacyRequest) {
          const confirmed = await recoverTransactionRequest(
            bookId,
            legacyRequest
          );

          if (!active) return;

          if (!confirmed ||
              localStorage.getItem(legacyKey) !== legacyRequest) {
            setPendingCreate(true);
            return;
          }

          localStorage.removeItem(legacyKey);
          setReload((value) => value + 1);
        }
        const requestId = localStorage.getItem(pendingRequestKey);

        if (!requestId) {
          if (active) setPendingCreate(false);
          return;
        }

        const transactionId = await recoverTransactionRequest(
          bookId,
          requestId
        );

        if (!active) return;

        if (
          transactionId &&
          localStorage.getItem(pendingRequestKey) === requestId
        ) {
          localStorage.removeItem(pendingRequestKey);
          setPendingCreate(false);
          setReload((value) => value + 1);
        } else {
          setPendingCreate(true);
        }
      } catch {
        if (active) setPendingCreate(true);
      }
    }

    if (pendingRequestKey && navigator.locks) {
      void navigator.locks.request(
        pendingRequestKey,
        async () => {
          if (active) await recover();
        }
      ).catch(() => {
        if (active) setPendingCreate(true);
      });
    } else {
      void recover();
    }

    return () => {
      active = false;
    };
  }, [bookId, pendingRequestKey, reload]);


  const dialogRef =
    useRef<HTMLDialogElement>(null);

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const [
          data,
          settlementData,
          fundAccountData,
          transferData,
          statusData,
        ] = await Promise.all([
          getTransactions(bookId, date),
          isStaff
            ? Promise.resolve(null)
            : getDailySettlement(bookId, date),
          getFundAccounts(bookId),
          canManage
            ? getFundAccountTransfers(bookId, date)
            : Promise.resolve([] as FundAccountTransfer[]),
          isStaff
            ? getBookDayStatus(bookId, date)
            : Promise.resolve(null),
        ]);

        if (!active) return;

        setTransactions(data);
        setFundAccounts(fundAccountData);
        setFundTransfers(transferData);
        setSettlement(settlementData);
        setStaffStatus(statusData);
        setSettlementLoadedDate(date);
        setLoadFailed(false);
      } catch {
        if (!active) return;

        setTransactions([]);
        setFundAccounts([]);
        setFundTransfers([]);
        setSettlementLoadedDate(null);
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
  }, [bookId, date, reload, isStaff, canManage]);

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
      transferBusyRef.current ||
      operation.current ||
      attachmentBusyRef.current ||
      !isValidTransactionDate(value) ||
      value === date
    ) {
      return;
    }

    setLoading(true);
    setTransactions([]);
    setFundAccounts([]);
    setFundTransfers([]);
    setSettlementLoadedDate(null);
    setLoadFailed(false);
    setMessage(null);
    setDate(value);
  }

  function refresh() {
    if (
      transferBusyRef.current ||
      operation.current ||
      attachmentBusyRef.current
    ) return;

    setLoading(true);
    setMessage(null);
    setReload((value) => value + 1);
  }

  function openCreate(
    type: TransactionType,
    accountId?: string
  ) {
    if (
      transferBusyRef.current ||
      operation.current ||
      attachmentBusyRef.current ||
      isSettled ||
      !settlementReady ||
      date > getMalaysiaDate() ||
      loading ||
      loadFailed ||
      totalsFailed
    ) {
      return;
    }

    if (
      accountId &&
      !availableFundAccounts.some(
        (account) => account.id === accountId
      )
    ) {
      return;
    }

    if (pendingCreate || !pendingRequestKey) return;
    createRequestId.current = null;
    setEditingId(null);
    setForm({
      ...emptyForm(type),
      fund_account_id:
        accountId ??
        (
          availableFundAccounts.length === 1
            ? availableFundAccounts[0].id
            : ""
        ),
    });
    setMessage(null);
    setEditorOpen(true);
  }

  function openEdit(
    transaction: AccountTransaction
  ) {
    if (transaction.book_id !== bookId || transaction.transaction_date !== date || transaction.is_deleted) return;
    if (transferBusyRef.current || attachmentBusyRef.current || operation.current) return;
    if (
      date > getMalaysiaDate() ||
      attachmentBusyRef.current
    ) {
      return;
    }

    if (isSettled || !settlementReady || loading || loadFailed) return;
    if (operation.current) return;

    editVersion.current = transaction.updated_at;
    setEditingId(transaction.id);

    setForm({
      fund_account_id:
        transaction.fund_account_id ?? "",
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
    setMessage((current) => current === "unconfirmed" ? current : null);
  }

  async function saveTransaction() {
    if (transferBusyRef.current || attachmentBusyRef.current || operation.current) return;
    if (isSettled || !settlementReady || loading || loadFailed) return;
    if (operation.current) return;

    if (date > getMalaysiaDate()) return;

    const originalTransaction = editingId
      ? transactions.find(
          (item) => item.id === editingId
        )
      : undefined;

    if (editingId && !originalTransaction) {
      setMessage("error");
      return;
    }

    const selectedAccountId =
      form.fund_account_id || null;

    const originalAccountId =
      originalTransaction?.fund_account_id ?? null;

    const accountIsAvailable =
      availableFundAccounts.some(
        (account) =>
          account.id === selectedAccountId
      );

    if (
      selectedAccountId === null
        ? (
            originalAccountId !== null ||
            (
              !editingId &&
              availableFundAccounts.length > 0
            )
          )
        : (
            !accountIsAvailable &&
            (
              !editingId ||
              selectedAccountId !== originalAccountId
            )
          )
    ) {
      setMessage("invalid");
      return;
    }

    const cents = parseAmountToCents(form.amount);

    if (
      cents === null ||
      !isValidTransactionTitle(form.title) ||
      Array.from(form.notes).length > (editingId ? MAX_NOTES_LENGTH : 1000)
    ) {
      setMessage("invalid");
      return;
    }

    operation.current = true;
    setBusy(true);
    setMessage(null);

    try {
      const input = {
        fund_account_id: selectedAccountId,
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
          input,
          editVersion.current
        );

        setTransactions((current) =>
          current.map((transaction) =>
            transaction.id === updated.id
              ? updated
              : transaction
          )
        );
      } else {
        if (!pendingRequestKey || !requestActor || pendingCreate ||
            localStorage.getItem(pendingRequestKey) ||
            localStorage.getItem(`daily-account:pending-create:${bookId}`)) {
          throw new Error("TRANSACTION_CREATE_UNCONFIRMED");
        }

        const { data: currentAuth, error: currentAuthError } =
          await createClient().auth.getUser();

        if (currentAuthError || currentAuth.user?.id !== requestActor) {
          throw new Error("AUTH_REQUIRED");
        }

        if (!navigator.locks) {
          throw new Error("REQUEST_LOCK_UNAVAILABLE");
        }

        createRequestId.current ??= crypto.randomUUID();

        const requestId = createRequestId.current;

        const created = await navigator.locks.request(
          pendingRequestKey,
          async () => {
            if (localStorage.getItem(pendingRequestKey) ||
                localStorage.getItem(`daily-account:pending-create:${bookId}`)) {
              throw new Error("TRANSACTION_CREATE_UNCONFIRMED");
            }

            localStorage.setItem(pendingRequestKey, requestId);

            if (localStorage.getItem(pendingRequestKey) !== requestId) {
              throw new Error("TRANSACTION_CREATE_UNCONFIRMED");
            }

            setPendingCreate(true);

            const result = await createTransaction({
              ...input,
              book_id: bookId,
            }, requestId, requestActor);

            if (localStorage.getItem(pendingRequestKey) === requestId) {
              localStorage.removeItem(pendingRequestKey);
              setPendingCreate(false);
            }

            return result;
          }
        );

        createRequestId.current = null;

        setTransactions((current) => [
          created,
          ...current.filter((item) => item.id !== created.id),
        ]);
      }

      setEditorOpen(false);
    } catch {
      setLoadFailed(true);
      setMessage("unconfirmed");
    } finally {
      operation.current = false;
      setBusy(false);
    }
  }

  async function removeTransaction(
    transaction: AccountTransaction
  ) {
    if (transaction.book_id !== bookId || transaction.transaction_date !== date || transaction.is_deleted) return;
    if (transferBusyRef.current || attachmentBusyRef.current || operation.current) return;
    if (
      date > getMalaysiaDate() ||
      attachmentBusyRef.current
    ) {
      return;
    }

    if (isSettled || !settlementReady || loading || loadFailed) return;
    if (
      transferBusyRef.current ||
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
      setLoadFailed(true);
      setMessage("unconfirmed");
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
    settlementUnavailable || isSettled || pendingCreate || !requestActor;

  async function handleSettlement() {
    if (!canManage) {
      throw new Error("BOOK_ACCESS_DENIED");
    }
    if (
      transferBusyRef.current ||
      operation.current ||
      settlementUnavailable ||
      pendingCreate ||
      !requestActor ||
      attachmentBusyRef.current ||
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
    if (role !== "owner") {
      throw new Error("BOOK_ACCESS_DENIED");
    }
    if (
      transferBusyRef.current ||
      operation.current ||
      settlementUnavailable ||
      pendingCreate ||
      !requestActor ||
      attachmentBusyRef.current ||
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
            disabled={busy || attachmentBusy || transferBusy}
            onChange={(event) =>
              changeDate(event.target.value)
            }
            className="h-11 rounded-xl border border-[#DDE5DB] bg-white px-3 text-sm"
          />

          <button
            type="button"
            disabled={busy || attachmentBusy || transferBusy}
            onClick={() =>
              changeDate(getMalaysiaDate())
            }
            className="h-11 rounded-xl border border-[#DDE5DB] bg-white px-4 text-sm font-semibold"
          >
            {t.today}
          </button>

          <button
            type="button"
            disabled={busy || loading || transferBusy || attachmentBusy}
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

      {isStaff && (
        <div className="rounded-xl border border-[#DDE5DB] bg-[#F7F8F3] p-4 text-sm">
          <p className="font-semibold">
            {language === "zh"
              ? "员工记账模式"
              : language === "ms"
                ? "Mod Akaun Pekerja"
                : "Staff Accounting Mode"}
          </p>
          <p className="mt-2">
            {language === "zh"
              ? "仅显示您自己的交易记录。"
              : language === "ms"
                ? "Hanya transaksi anda dipaparkan."
                : "Only your own transactions are displayed."}
          </p>
          <p className="mt-2 font-semibold">
            {loading || !settlementReady || loadFailed
              ? (
                  language === "zh"
                    ? "结算状态暂不可用"
                    : language === "ms"
                      ? "Status belum tersedia"
                      : "Settlement status unavailable"
                )
              : isSettled
                ? (
                    language === "zh"
                      ? "已结算 — 只读"
                      : language === "ms"
                        ? "Ditutup — baca sahaja"
                        : "Settled — read only"
                  )
                : (
                    language === "zh"
                      ? "账目开放"
                      : language === "ms"
                        ? "Akaun dibuka"
                        : "Accounting open"
                  )}
          </p>
        </div>
      )}

      {canManage && (
      <>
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
              {settlementUnavailable || pendingCreate || !requestActor
                ? "—"
                : formatMoney(item.amount)}
            </p>

          </div>
        ))}

      </div>

      {isSettled && settlement ? (
        <FundAccountSnapshot settlement={settlement} />
      ) : (
      <FundAccountSummary
        key={`${bookId}:${date}`}
        bookId={bookId}
        date={date}
        accounts={fundAccounts}
        transactions={transactions}
        transfers={fundTransfers}
        loading={loading}
        loadFailed={loadFailed || totalsFailed || pendingCreate || !requestActor}
        disabled={
          busy ||
          transferBusy ||
          editorOpen ||
          attachmentBusy ||
          attachmentId !== null ||
          !settlementReady ||
          date > getMalaysiaDate()
        }
        isSettled={isSettled}
        onAccountChanged={handleFundAccountChanged}
        onAddTransaction={openCreate}
      />
      )}

      <CreateFundTransfer
        key={`create-transfer:${bookId}:${date}:${reload}`}
        bookId={bookId}
        date={date}
        accounts={fundAccounts}
        disabled={
          busy ||
          transferBusy ||
          unavailable ||
          editorOpen ||
          attachmentBusy ||
          attachmentId !== null
        }
        onCreated={handleTransferCreated}
        onBusyChange={handleTransferBusyChange}
      />

      </>
      )}

      {pendingCreate && !loading && (
        <div role="alert" className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm">
          {language === "zh"
            ? "有一笔交易尚未确认。请刷新检查，暂时不要重复新增。"
            : language === "ms"
              ? "Transaksi belum disahkan. Muat semula sebelum menambah transaksi."
              : "A transaction is unconfirmed. Refresh before adding another transaction."}

          <button
            type="button"
            disabled={busy || loading || transferBusy || attachmentBusy}
            onClick={refresh}
            className="mt-3 block rounded-lg border border-amber-300 bg-white px-4 py-2 font-semibold disabled:opacity-50"
          >
            {language === "zh"
              ? "重新确认交易"
              : language === "ms"
                ? "Semak semula transaksi"
                : "Check transaction status"}
          </button>
        </div>
      )}

      {/* Add income and expense */}

      <div className="grid grid-cols-2 gap-3">

        <button
          type="button"
          disabled={
            busy ||
            unavailable ||
            attachmentBusy ||
            date > getMalaysiaDate()
          }
          onClick={() => openCreate("income")}
          className="flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#174D3B] px-3 py-3 text-sm font-semibold text-white hover:bg-[#21664E] disabled:opacity-50"
        >
          <Plus size={20} />
          {t.addIncome}
        </button>

        <button
          type="button"
          disabled={
            busy ||
            unavailable ||
            attachmentBusy ||
            date > getMalaysiaDate()
          }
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
          {message === "unconfirmed" ? t.unconfirmed : t.error}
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

                    <p className="mt-1 break-words text-xs font-medium text-[#174D3B]">
                      {fundText.label}:{" "}
                      {transaction.fund_account_id
                        ? fundAccounts.find(
                            (account) =>
                              account.id ===
                              transaction.fund_account_id
                          )?.name ?? fundText.missing
                        : fundText.unclassified}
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
                      disabled={busy || attachmentBusy || transferBusy}
                      aria-label={t.attachments}
                      title={t.attachments}
                      onClick={() => {
                        if (operation.current || attachmentBusyRef.current || transferBusyRef.current) return;

                        const dialog = attachmentDialogRef.current;

                        if (dialog && !dialog.open) {
                          dialog.showModal();
                        }

                        setAttachmentId(transaction.id);
                      }}
                      className="flex h-9 w-9 items-center justify-center rounded-lg text-[#174D3B] hover:bg-[#EDF2EB] disabled:opacity-40"
                    >
                      <Paperclip size={18} />
                    </button>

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

      {canManage && (
      <>
      <FundTransferList
        key={`transfer-list:${bookId}:${date}`}
        bookId={bookId}
        date={date}
        accounts={fundAccounts}
        transfers={fundTransfers}
        loading={loading}
        loadFailed={loadFailed}
        disabled={
          busy ||
          transferBusy ||
          editorOpen ||
          attachmentBusy ||
          attachmentId !== null ||
          !settlementReady
        }
        isSettled={isSettled}
        onDeleted={handleTransferDeleted}
        onBusyChange={handleTransferBusyChange}
      />

      <DailySettlementPanel
        key={`${bookId}:${date}:${reload}`}
        date={date}
        settlement={settlement}
        totals={totals}
        loading={loading}
        unavailable={settlementUnavailable || pendingCreate || !requestActor}
        busy={busy || editorOpen || attachmentId !== null || attachmentBusy || transferBusy}
        onSettle={handleSettlement}
        onReopen={handleReopen}
        canReopen={role === "owner"}
      />
      </>
      )}

      <dialog
        ref={attachmentDialogRef}
        aria-labelledby="attachment-dialog-title"
        onCancel={(event) => {
          event.preventDefault();
          closeAttachments();
        }}
        className="fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-2xl bg-white p-5 text-[#173D30] shadow-2xl backdrop:bg-black/40 sm:p-7"
      >
        <div className="mb-5 flex items-center justify-between gap-3">
          <h3
            id="attachment-dialog-title"
            className="text-xl font-bold"
          >
            {t.attachments}
          </h3>

          <button
            type="button"
            disabled={attachmentBusy}
            aria-label={t.cancel}
            onClick={closeAttachments}
            className="rounded-lg p-2 text-[#68786F] disabled:opacity-40"
          >
            <X size={22} />
          </button>
        </div>

        {attachmentId && (
          <AttachmentPanel bookId={bookId}
            key={`${bookId}:${date}:${attachmentId}`}
            transactionId={attachmentId}
            locked={isSettled || !settlementReady || loading || loadFailed}
            onBusyChange={(value) => {
              attachmentBusyRef.current = value;
              setAttachmentBusy(value);
            }}
          />
        )}
      </dialog>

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
            disabled={busy}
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
                htmlFor="transaction-fund-account"
                className="mb-2 block text-sm font-semibold"
              >
                {fundText.label}
              </label>

              <select
                id="transaction-fund-account"
                value={form.fund_account_id}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    fund_account_id:
                      event.target.value,
                  }))
                }
                className={inputClass}
              >
                <option
                  value=""
                  disabled={
                    editingId
                      ? Boolean(
                          transactions.find(
                            (item) =>
                              item.id === editingId
                          )?.fund_account_id
                        )
                      : availableFundAccounts.length > 0
                  }
                >
                  {!editingId &&
                  availableFundAccounts.length > 0
                    ? fundText.select
                    : fundText.unclassified}
                </option>

                {form.fund_account_id &&
                  !availableFundAccounts.some(
                    (account) =>
                      account.id ===
                      form.fund_account_id
                  ) && (
                    <option
                      value={form.fund_account_id}
                    >
                      {fundAccounts.find(
                        (account) =>
                          account.id ===
                          form.fund_account_id
                      )?.name ?? fundText.missing}
                      {" ("}
                      {fundText.archived}
                      {")"}
                    </option>
                  )}

                {availableFundAccounts.map(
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
                autoComplete="off"
                enterKeyHint="next"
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
                maxLength={editingId ? MAX_NOTES_LENGTH : 1000}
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
                disabled={busy || loading || loadFailed}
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
