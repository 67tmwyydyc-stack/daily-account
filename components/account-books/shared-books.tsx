"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Users, LoaderCircle } from "lucide-react";
import { useLanguage } from "@/lib/language";
import { getInvitationErrorMessage } from "@/lib/account-books/invitation-errors";

import {
  getSharedBooks,
  joinSharedBook,
  type SharedBook,
} from "@/lib/account-books/api";

const translations = {
  en: {
    title: "Shared Account Books",
    description: "Books shared with you by other owners.",
    join: "Join Book",
    code: "Invitation code",
    manager: "Manager",
    staff: "Staff",
    empty: "No shared account books.",
    loading: "Loading shared books...",
    error: "Unable to load shared books.",
    invalid: "Enter a valid 32-character invitation code.",
    failed: "Unable to join. Check your invitation code.",
    success: "Successfully joined the account book.",
    refresh: "Refresh",
    pending: "Shared workspace is being prepared.",
    joining: "Joining...",
  },
  zh: {
    title: "共享账本",
    description: "其他账本拥有者与您共享的账本。",
    join: "加入账本",
    code: "邀请码",
    manager: "管理员",
    staff: "员工",
    empty: "暂时没有共享账本。",
    loading: "正在读取共享账本...",
    error: "无法读取共享账本。",
    invalid: "请输入有效的32位邀请码。",
    failed: "加入失败，请检查邀请码。",
    success: "成功加入账本。",
    refresh: "刷新",
    pending: "共享记账界面正在准备中。",
    joining: "正在加入...",
  },
  ms: {
    title: "Buku Akaun Dikongsi",
    description: "Buku yang dikongsi oleh pemilik lain.",
    join: "Sertai Buku",
    code: "Kod jemputan",
    manager: "Pengurus",
    staff: "Pekerja",
    empty: "Tiada buku akaun dikongsi.",
    loading: "Memuatkan buku dikongsi...",
    error: "Gagal memuatkan buku dikongsi.",
    invalid: "Masukkan kod jemputan 32 aksara yang sah.",
    failed: "Gagal menyertai. Semak kod jemputan.",
    success: "Berjaya menyertai buku akaun.",
    refresh: "Muat semula",
    pending: "Ruang kerja dikongsi sedang disediakan.",
    joining: "Sedang menyertai...",
  },
};

export default function SharedBooks() {
  const { language } = useLanguage();
  const t = translations[language];

  const [books, setBooks] = useState<SharedBook[]>([]);
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [joining, setJoining] = useState(false);
  const [reload, setReload] = useState(0);

  const [message, setMessage] = useState<
    "invalid" | "failed" | "success" | null
  >(null);

  const [joinError, setJoinError] =
    useState<unknown>(null);

  const operation = useRef(false);

  useEffect(() => {
    let active = true;

    getSharedBooks()
      .then((data) => {
        if (!active) return;
        setBooks(data);
        setFailed(false);
      })
      .catch(() => {
        if (!active) return;
        setBooks([]);
        setFailed(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [reload]);

  function refresh() {
    setLoading(true);
    setReload((value) => value + 1);
  }

  async function join() {
    if (operation.current) return;

    if (!/^[0-9a-f]{32}$/i.test(code.trim())) {
      setMessage("invalid");
      return;
    }

    operation.current = true;
    setJoining(true);
    setMessage(null);

    try {
      await joinSharedBook(code);
      setCode("");
      setMessage("success");
      refresh();
    } catch (error) {
      setJoinError(error);
      setMessage("failed");
    } finally {
      operation.current = false;
      setJoining(false);
    }
  }

  return (
    <section className="mt-10 border-t border-[#DDE5DB] pt-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold">
            {t.title}
          </h2>
          <p className="mt-2 text-sm text-[#68786F]">
            {t.description}
          </p>
        </div>

        <button
          type="button"
          disabled={loading || joining}
          onClick={refresh}
          className="rounded-xl border border-[#DDE5DB] bg-white px-4 py-3 text-sm font-semibold disabled:opacity-50"
        >
          {t.refresh}
        </button>
      </div>

      <form
        onSubmit={(event) => {
          event.preventDefault();
          void join();
        }}
        className="mt-5 rounded-2xl border border-[#DDE5DB] bg-white p-4"
      >
        <label
          htmlFor="shared-book-code"
          className="mb-2 block text-sm font-semibold"
        >
          {t.code}
        </label>

        <div className="flex flex-wrap gap-3">
          <input
            id="shared-book-code"
            value={code}
            maxLength={32}
            autoComplete="off"
            spellCheck={false}
            disabled={joining}
            onChange={(event) => {
              setCode(event.target.value);
              setMessage(null);
            }}
            placeholder={t.code}
            className="h-12 min-w-0 flex-1 basis-48 rounded-xl border border-[#DDE5DB] px-4 outline-none focus:border-[#51856A]"
          />

          <button
            type="submit"
            disabled={joining}
            className="flex h-12 items-center gap-2 rounded-xl bg-[#174D3B] px-5 font-semibold text-white disabled:opacity-50"
          >
            {joining && (
              <LoaderCircle size={18} className="animate-spin" />
            )}
            {joining ? t.joining : t.join}
          </button>
        </div>

        {message && (
          <p
            role="status"
            className={`mt-3 text-sm ${
              message === "success"
                ? "text-green-700"
                : "text-red-700"
            }`}
          >
            {message === "failed"
              ? getInvitationErrorMessage(
                  joinError,
                  language
                )
              : t[message]}
          </p>
        )}
      </form>

      {loading ? (
        <p role="status" className="py-8 text-center text-sm">
          {t.loading}
        </p>
      ) : failed ? (
        <p role="alert" className="py-8 text-center text-red-700">
          {t.error}
        </p>
      ) : books.length === 0 ? (
        <p className="py-8 text-center text-sm text-[#68786F]">
          {t.empty}
        </p>
      ) : (
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {books.map((book) => (
            <article
              key={book.book_id}
              className="rounded-2xl border border-[#DDE5DB] bg-white p-5"
            >
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-[#E8F2EA] p-3">
                  <Users size={24} />
                </div>

                <div className="min-w-0">
                  <h3 className="break-words font-bold">
                    {book.book_name}
                  </h3>
                  <p className="mt-1 text-sm text-[#68786F]">
                    {t[book.member_role]} / {book.currency}
                  </p>
                </div>
              </div>

              <p className="mt-4 border-t border-[#EDF2EB] pt-3 text-xs text-[#68786F]">
                <Link
                  href={`/account-books/${book.book_id}`}
                  prefetch={false}
                  className="flex min-h-11 items-center justify-center rounded-xl bg-[#174D3B] px-4 py-3 text-sm font-semibold text-white hover:bg-[#21664E]"
                >
                  {language === "zh"
                    ? "进入账本"
                    : language === "ms"
                      ? "Buka Buku Akaun"
                      : "Open Account Book"}
                </Link>
              </p>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}