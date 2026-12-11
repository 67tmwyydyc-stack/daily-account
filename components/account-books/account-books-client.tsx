"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

import {
  ArrowLeft,
  Plus,
  Search,
  Star,
  LayoutGrid,
  List,
  Pencil,
  Archive,
  ArchiveRestore,
  X,
  Check,
  LoaderCircle,
  Wallet,
  AlertCircle,
} from "lucide-react";

import { useLanguage } from "@/lib/language";
import LanguageSwitcher from "@/components/language-switcher";
import BookIcon from "./book-icon";
import BookLogo from "./book-logo";
import SharedBooks from "./shared-books";
import BusinessBookBadge from "./business-book-badge";

import {
  BOOK_TYPES,
  BOOK_ICONS,
  BOOK_COLORS,
  DEFAULT_BOOK,
  DEFAULT_BOOK_SORT,
  DEFAULT_BOOK_VIEW,
  isValidBookName,
  type AccountBook,
  type BookSort,
  type BookView,
  type CreateAccountBookInput,
} from "@/lib/account-books/config";

import {
  getAccountBooks,
  createAccountBook,
  updateAccountBook,
  setBookFavorite,
  archiveAccountBook,
  restoreAccountBook,
} from "@/lib/account-books/api";

import {
  getBookPreferences,
  saveBookPreferences,
  filterAndSortBooks,
} from "@/lib/account-books/preferences";

const translations = {
  en: {
    back: "Dashboard",
    title: "My Account Books",
    subtitle: "Manage your personal and business accounts.",
    create: "New Book",
    edit: "Edit Book",
    search: "Search account books...",
    active: "Active",
    archived: "Archived",
    name: "Book name",
    placeholder: "Enter account book name",
    type: "Book type",
    icon: "Choose an icon",
    color: "Choose a color",
    personal: "Personal",
    family: "Family",
    restaurant: "Restaurant",
    business: "Business",
    save: "Save",
    cancel: "Cancel",
    saving: "Saving...",
    empty: "No account books found.",
    emptyHint: "Create your first account book to get started.",
    invalidName: "Enter a name between 1 and 100 characters.",
    error: "Unable to complete the operation. Please try again.",
    retry: "Retry",
    archive: "Archive",
    restore: "Restore",
    archiveConfirm: "Archive this account book?",
    favorite: "Add to favorites",
    unfavorite: "Remove from favorites",
    created: "Created",
    books: "account books",
    grid: "Grid view",
    list: "List view",
    sort: "Sort account books",
    az: "Name A–Z",
    za: "Name Z–A",
    newest: "Newest first",
    oldest: "Oldest first",
    loading: "Loading account books...",
  },

  zh: {
    back: "控制面板",
    title: "我的账本",
    subtitle: "管理您的个人及商业账本。",
    create: "新建账本",
    edit: "编辑账本",
    search: "搜索账本或店铺名称...",
    active: "使用中",
    archived: "已归档",
    name: "账本名称",
    placeholder: "请输入账本名称",
    type: "账本类型",
    icon: "选择图标",
    color: "选择颜色",
    personal: "个人",
    family: "家庭",
    restaurant: "餐厅",
    business: "公司",
    save: "保存",
    cancel: "取消",
    saving: "正在保存...",
    empty: "没有找到账本。",
    emptyHint: "创建您的第一个账本，开始记账。",
    invalidName: "请输入1至100个字符的账本名称。",
    error: "操作失败，请重试。",
    retry: "重试",
    archive: "归档",
    restore: "恢复",
    archiveConfirm: "确定归档此账本？",
    favorite: "收藏置顶",
    unfavorite: "取消收藏",
    created: "创建日期",
    books: "个账本",
    grid: "宫格显示",
    list: "列表显示",
    sort: "账本排序",
    az: "名称 A–Z",
    za: "名称 Z–A",
    newest: "最新创建优先",
    oldest: "最早创建优先",
    loading: "正在读取账本...",
  },

  ms: {
    back: "Papan Pemuka",
    title: "Buku Akaun Saya",
    subtitle: "Urus akaun peribadi dan perniagaan anda.",
    create: "Buku Baharu",
    edit: "Edit Buku",
    search: "Cari buku akaun...",
    active: "Aktif",
    archived: "Diarkibkan",
    name: "Nama buku akaun",
    placeholder: "Masukkan nama buku akaun",
    type: "Jenis buku",
    icon: "Pilih ikon",
    color: "Pilih warna",
    personal: "Peribadi",
    family: "Keluarga",
    restaurant: "Restoran",
    business: "Perniagaan",
    save: "Simpan",
    cancel: "Batal",
    saving: "Sedang menyimpan...",
    empty: "Tiada buku akaun dijumpai.",
    emptyHint: "Cipta buku akaun pertama anda.",
    invalidName: "Masukkan nama antara 1 hingga 100 aksara.",
    error: "Operasi gagal. Sila cuba lagi.",
    retry: "Cuba lagi",
    archive: "Arkib",
    restore: "Pulihkan",
    archiveConfirm: "Arkibkan buku akaun ini?",
    favorite: "Tambah ke kegemaran",
    unfavorite: "Buang daripada kegemaran",
    created: "Dicipta",
    books: "buku akaun",
    grid: "Paparan grid",
    list: "Paparan senarai",
    sort: "Susun buku akaun",
    az: "Nama A–Z",
    za: "Nama Z–A",
    newest: "Terbaharu dahulu",
    oldest: "Terlama dahulu",
    loading: "Memuatkan buku akaun...",
  },
};

const EMPTY_FORM: CreateAccountBookInput = {
  name: "",
  book_type: DEFAULT_BOOK.book_type,
  icon: DEFAULT_BOOK.icon,
  color: DEFAULT_BOOK.color,
};

export default function AccountBooksClient({
  userId,
}: {
  userId: string;
}) {
  const { language } = useLanguage();
  const t = translations[language];

  const [books, setBooks] = useState<AccountBook[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [reload, setReload] = useState(0);

  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<BookSort>(DEFAULT_BOOK_SORT);
  const [view, setView] = useState<BookView>(DEFAULT_BOOK_VIEW);
  const [showArchived, setShowArchived] = useState(false);

  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [form, setForm] =
    useState<CreateAccountBookInput>({ ...EMPTY_FORM });

  const [busy, setBusy] = useState(false);
  const [message, setMessage] =
    useState<"error" | "invalidName" | null>(null);

  const operation = useRef(false);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    let active = true;

    async function initialize() {
      try {
        const preferences = getBookPreferences(userId);
        const data = await getAccountBooks();

        if (!active) return;

        setSort(preferences.sort);
        setView(preferences.view);
        setBooks(data);
        setLoadFailed(false);
      } catch {
        if (active) setLoadFailed(true);
      } finally {
        if (active) setLoading(false);
      }
    }

    void initialize();

    return () => {
      active = false;
    };
  }, [userId, reload]);

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) return;

    if (editorOpen && !dialog.open) {
      dialog.showModal();
    } else if (!editorOpen && dialog.open) {
      dialog.close();
    }
  }, [editorOpen]);

  const visibleBooks = filterAndSortBooks(
    books,
    search,
    sort,
    showArchived,
    language
  );

  function changeSort(value: BookSort) {
    setSort(value);
    saveBookPreferences(userId, {
      sort: value,
      view,
    });
  }

  function changeView(value: BookView) {
    setView(value);
    saveBookPreferences(userId, {
      sort,
      view: value,
    });
  }

  function openCreate() {
    if (operation.current) return;

    setEditingId(null);
    setForm({ ...EMPTY_FORM });
    setMessage(null);
    setEditorOpen(true);
  }

  function openEdit(book: AccountBook) {
    if (operation.current) return;

    setEditingId(book.id);
    setForm({
      name: book.name,
      book_type: book.book_type,
      icon: book.icon,
      color: book.color,
    });

    setMessage(null);
    setEditorOpen(true);
  }

  function closeEditor() {
    if (operation.current) return;

    setEditorOpen(false);
    setMessage(null);
  }

  function replaceBook(updated: AccountBook) {
    setBooks((current) =>
      current.map((book) =>
        book.id === updated.id ? updated : book
      )
    );
  }

  async function saveBook() {
    if (operation.current) return;

    if (!isValidBookName(form.name)) {
      setMessage("invalidName");
      return;
    }

    operation.current = true;
    setBusy(true);
    setMessage(null);

    try {
      if (editingId) {
        const updated = await updateAccountBook(
          editingId,
          form
        );

        replaceBook(updated);
      } else {
        const created = await createAccountBook(form);

        setBooks((current) => [...current, created]);
        setShowArchived(false);
        setSearch("");
      }

      setEditorOpen(false);
    } catch {
      setMessage("error");
    } finally {
      operation.current = false;
      setBusy(false);
    }
  }

  async function toggleFavorite(book: AccountBook) {
    if (operation.current) return;

    operation.current = true;
    setBusy(true);
    setMessage(null);

    try {
      const updated = await setBookFavorite(
        book.id,
        !book.is_favorite
      );

      replaceBook(updated);
    } catch {
      setMessage("error");
    } finally {
      operation.current = false;
      setBusy(false);
    }
  }

  async function toggleArchive(book: AccountBook) {
    if (operation.current) return;

    if (
      !book.is_archived &&
      !window.confirm(t.archiveConfirm)
    ) {
      return;
    }

    operation.current = true;
    setBusy(true);
    setMessage(null);

    try {
      const updated = book.is_archived
        ? await restoreAccountBook(book.id)
        : await archiveAccountBook(book.id);

      replaceBook(updated);
    } catch {
      setMessage("error");
    } finally {
      operation.current = false;
      setBusy(false);
    }
  }

  const inputClass =
    "h-12 w-full rounded-xl border border-[#DDE5DB] bg-white px-4 text-sm outline-none focus:border-[#51856A] focus:ring-2 focus:ring-[#51856A]/15";

  const iconButton =
    "flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-[#68786F] transition hover:bg-[#EDF2EB] hover:text-[#174D3B] disabled:opacity-40";

  const locale =
    language === "zh"
      ? "zh-MY"
      : language === "ms"
        ? "ms-MY"
        : "en-MY";

  return (
    <main className="min-h-screen bg-[#F7F8F3] text-[#173D30]">
      <header className="border-b border-[#DDE5DB] bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-4">
          <Link
            href="/dashboard"
            className="flex items-center gap-2 text-sm font-semibold"
          >
            <ArrowLeft size={18} />
            {t.back}
          </Link>

          <div className="flex items-center gap-2 font-bold">
            <Wallet size={22} />
            Daily Account
          </div>

          <LanguageSwitcher />
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-5 py-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold">
              {t.title}
            </h1>

            <p className="mt-2 text-sm text-[#68786F]">
              {t.subtitle}
            </p>
          </div>

          <button
            type="button"
            onClick={openCreate}
            disabled={busy || loading || loadFailed}
            className="flex h-12 items-center gap-2 rounded-xl bg-[#174D3B] px-5 font-semibold text-white hover:bg-[#21664E] disabled:opacity-50"
          >
            <Plus size={20} />
            {t.create}
          </button>
        </div>

        <div className="mt-8 rounded-2xl border border-[#DDE5DB] bg-white p-4">
          <div className="flex flex-wrap gap-2">
            {[false, true].map((archived) => (
              <button
                key={String(archived)}
                type="button"
                aria-pressed={showArchived === archived}
                onClick={() => setShowArchived(archived)}
                className={`rounded-lg px-4 py-2 text-sm font-semibold ${
                  showArchived === archived
                    ? "bg-[#174D3B] text-white"
                    : "bg-[#F0F4EF] text-[#68786F]"
                }`}
              >
                {archived ? t.archived : t.active}
                {" "}
                ({books.filter(
                  (book) => book.is_archived === archived
                ).length})
              </button>
            ))}
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <div className="relative min-w-0 flex-1 basis-56">
              <Search
                size={19}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-[#819187]"
              />

              <input
                type="search"
                aria-label={t.search}
                placeholder={t.search}
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
                className={`${inputClass} pl-11`}
              />
            </div>

            <select
              aria-label={t.sort}
              value={sort}
              onChange={(event) =>
                changeSort(event.target.value as BookSort)
              }
              className="h-12 max-w-full rounded-xl border border-[#DDE5DB] bg-white px-3 text-sm"
            >
              <option value="name-asc">{t.az}</option>
              <option value="name-desc">{t.za}</option>
              <option value="created-desc">{t.newest}</option>
              <option value="created-asc">{t.oldest}</option>
            </select>

            <div className="flex gap-1 rounded-xl bg-[#F0F4EF] p-1">
              <button
                type="button"
                aria-label={t.grid}
                aria-pressed={view === "grid"}
                onClick={() => changeView("grid")}
                className={`${iconButton} ${
                  view === "grid" ? "bg-white shadow-sm" : ""
                }`}
              >
                <LayoutGrid size={20} />
              </button>

              <button
                type="button"
                aria-label={t.list}
                aria-pressed={view === "list"}
                onClick={() => changeView("list")}
                className={`${iconButton} ${
                  view === "list" ? "bg-white shadow-sm" : ""
                }`}
              >
                <List size={20} />
              </button>
            </div>
          </div>
        </div>

        {message && !editorOpen && (
          <div
            role="alert"
            className="mt-4 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            <AlertCircle size={18} />
            {t[message]}
          </div>
        )}

        {loading ? (
          <div
            role="status"
            className="flex flex-col items-center gap-3 py-20"
          >
            <LoaderCircle
              size={32}
              className="animate-spin"
            />
            {t.loading}
          </div>
        ) : loadFailed ? (
          <div className="py-16 text-center">
            <p role="alert" className="text-red-600">
              {t.error}
            </p>

            <button
              type="button"
              onClick={() => {
                setLoading(true);
                setReload((value) => value + 1);
              }}
              className="mt-4 rounded-xl bg-[#174D3B] px-5 py-3 text-white"
            >
              {t.retry}
            </button>
          </div>
        ) : visibleBooks.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-dashed border-[#CBD8CC] bg-white py-16 text-center">
            <Wallet
              size={44}
              className="mx-auto text-[#819187]"
            />

            <p className="mt-4 font-semibold">
              {t.empty}
            </p>

            {!showArchived && !search.trim() && (
              <p className="mt-2 text-sm text-[#68786F]">
                {t.emptyHint}
              </p>
            )}
          </div>
        ) : (
          <>
            <p className="my-5 text-sm text-[#68786F]">
              {visibleBooks.length} {t.books}
            </p>

            <div
              className={
                view === "grid"
                  ? "grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
                  : "space-y-3"
              }
            >
              {visibleBooks.map((book) => (
                <article
                  key={book.id}
                  className={`rounded-2xl border border-[#DDE5DB] bg-white p-4 ${
                    view === "list"
                      ? "flex flex-wrap items-center gap-4"
                      : ""
                  }`}
                >
                  <div
                    className={`flex min-w-0 items-center gap-3 ${
                      view === "list" ? "flex-1 basis-48" : ""
                    }`}
                  >
                    <BookLogo
                      bookId={book.id}
                      bookType={book.book_type}
                      icon={book.icon}
                      color={book.color}
                    />

                    <div className="min-w-0 flex-1">
                      <h2 className="break-words font-bold">
                        {book.is_archived ? (
                          book.name
                        ) : (
                          <Link
                            href={`/account-books/${book.id}`}
                            className="transition hover:text-[#51856A] hover:underline"
                          >
                            {book.name}
                          </Link>
                        )}
                      </h2>

                      <p className="mt-1 text-xs text-[#68786F]">
                        {t[book.book_type]} · {book.currency}
                      </p>
                      <div className="mt-2 empty:hidden">
                        <BusinessBookBadge bookType={book.book_type} />
                      </div>
                    </div>
                  </div>

                  <p
                    className={`text-xs text-[#819187] ${
                      view === "grid" ? "mt-4" : ""
                    }`}
                  >
                    {t.created}:{" "}
                    {new Intl.DateTimeFormat(locale, {
                      dateStyle: "medium",
                      timeZone: "Asia/Kuala_Lumpur",
                    }).format(new Date(book.created_at))}
                  </p>

                  <div
                    className={`flex items-center gap-1 ${
                      view === "grid"
                        ? "mt-4 border-t border-[#EDF2EB] pt-3"
                        : ""
                    }`}
                  >
                    <button
                      type="button"
                      disabled={busy}
                      aria-pressed={book.is_favorite}
                      aria-label={
                        book.is_favorite
                          ? t.unfavorite
                          : t.favorite
                      }
                      title={
                        book.is_favorite
                          ? t.unfavorite
                          : t.favorite
                      }
                      onClick={() => toggleFavorite(book)}
                      className={iconButton}
                    >
                      <Star
                        size={20}
                        className={
                          book.is_favorite
                            ? "fill-amber-400 text-amber-500"
                            : ""
                        }
                      />
                    </button>

                    {!book.is_archived && (
                      <button
                        type="button"
                        disabled={busy}
                        aria-label={t.edit}
                        title={t.edit}
                        onClick={() => openEdit(book)}
                        className={iconButton}
                      >
                        <Pencil size={18} />
                      </button>
                    )}

                    <button
                      type="button"
                      disabled={busy}
                      aria-label={
                        book.is_archived
                          ? t.restore
                          : t.archive
                      }
                      title={
                        book.is_archived
                          ? t.restore
                          : t.archive
                      }
                      onClick={() => toggleArchive(book)}
                      className={iconButton}
                    >
                      {book.is_archived ? (
                        <ArchiveRestore size={19} />
                      ) : (
                        <Archive size={19} />
                      )}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </>
        )}
        <SharedBooks key={userId} />
      </div>

      <dialog
        ref={dialogRef}
        aria-labelledby="book-editor-title"
        onCancel={(event) => {
          event.preventDefault();
          closeEditor();
        }}
        className="fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-2xl bg-white p-5 text-[#173D30] shadow-2xl backdrop:bg-black/40 sm:p-7"
      >
        <div className="flex items-center justify-between gap-3">
          <h2
            id="book-editor-title"
            className="text-xl font-bold"
          >
            {editingId ? t.edit : t.create}
          </h2>

          <button
            type="button"
            aria-label={t.cancel}
            disabled={busy}
            onClick={closeEditor}
            className={iconButton}
          >
            <X size={22} />
          </button>
        </div>

        <div className="my-6 flex flex-col items-center gap-3">
          <BookIcon
            icon={form.icon}
            color={form.color}
            size="xl"
          />

          <p className="max-w-full break-words text-center font-semibold">
            {form.name || t.placeholder}
          </p>
        </div>

        <form
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            void saveBook();
          }}
        >
          <fieldset
            disabled={busy}
            className="min-w-0 space-y-5"
          >
            <div>
              <label
                htmlFor="book-name"
                className="mb-2 block text-sm font-semibold"
              >
                {t.name}
              </label>

              <input
                id="book-name"
                value={form.name}
                placeholder={t.placeholder}
                maxLength={100}
                onChange={(event) => {
                  setForm((current) => ({
                    ...current,
                    name: event.target.value,
                  }));

                  setMessage(null);
                }}
                className={inputClass}
              />
            </div>

            <div>
              <label
                htmlFor="book-type"
                className="mb-2 block text-sm font-semibold"
              >
                {t.type}
              </label>

              <select
                id="book-type"
                value={form.book_type}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    book_type: event.target.value as
                      CreateAccountBookInput["book_type"],
                  }))
                }
                className={inputClass}
              >
                {BOOK_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {t[type]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <p className="mb-3 text-sm font-semibold">
                {t.icon}
              </p>

              <div className="grid grid-cols-4 gap-2 sm:grid-cols-8">
                {BOOK_ICONS.map((icon) => (
                  <button
                    key={icon}
                    type="button"
                    aria-label={icon}
                    aria-pressed={form.icon === icon}
                    title={icon}
                    onClick={() =>
                      setForm((current) => ({
                        ...current,
                        icon,
                      }))
                    }
                    className={`flex justify-center rounded-xl border p-1 ${
                      form.icon === icon
                        ? "border-[#174D3B] bg-[#E4EEE5] ring-2 ring-[#174D3B]/20"
                        : "border-transparent hover:bg-[#F0F4EF]"
                    }`}
                  >
                    <BookIcon
                      icon={icon}
                      color={form.color}
                      size="sm"
                    />
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="mb-3 text-sm font-semibold">
                {t.color}
              </p>

              <div className="flex flex-wrap gap-3">
                {BOOK_COLORS.map((color) => (
                  <button
                    key={color}
                    type="button"
                    aria-label={color}
                    aria-pressed={form.color === color}
                    onClick={() =>
                      setForm((current) => ({
                        ...current,
                        color,
                      }))
                    }
                    style={{ backgroundColor: color }}
                    className="flex h-10 w-10 items-center justify-center rounded-full text-white"
                  >
                    {form.color === color && (
                      <Check size={20} />
                    )}
                  </button>
                ))}
              </div>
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
    </main>
  );
}