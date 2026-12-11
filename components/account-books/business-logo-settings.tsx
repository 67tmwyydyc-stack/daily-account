"use client";

import { useRef, useState } from "react";
import { LoaderCircle, Upload, Trash2 } from "lucide-react";
import { useLanguage } from "@/lib/language";
import BookLogo from "./book-logo";

import {
  type AccountBook,
} from "@/lib/account-books/config";

import {
  validateBusinessLogo,
} from "@/lib/account-books/business-config";

import {
  businessTranslations,
} from "@/lib/account-books/business-translations";

import {
  uploadBookLogo,
  removeBookLogo,
} from "@/lib/account-books/logo-api";

const extra = {
  zh: {
    hint: "支持 JPG、PNG、WEBP，最大 1MB。",
    success: "Logo 已更新",
    removed: "Logo 已移除",
    invalid: "请选择有效的图片，大小不可超过 1MB。",
    confirm: "确定移除商业 Logo？",
  },
  en: {
    hint: "JPG, PNG or WEBP, maximum 1 MB.",
    success: "Logo updated",
    removed: "Logo removed",
    invalid: "Choose a valid image up to 1 MB.",
    confirm: "Remove the business logo?",
  },
  ms: {
    hint: "JPG, PNG atau WEBP, maksimum 1 MB.",
    success: "Logo dikemas kini",
    removed: "Logo dibuang",
    invalid: "Pilih imej yang sah sehingga 1 MB.",
    confirm: "Buang logo perniagaan?",
  },
} as const;

export default function BusinessLogoSettings({
  book,
}: {
  book: AccountBook;
}) {
  const { language } = useLanguage();
  const t = businessTranslations[language];
  const e = extra[language];

  const input = useRef<HTMLInputElement>(null);
  const operation = useRef(false);

  const [busy, setBusy] = useState(false);
  const [revision, setRevision] = useState(0);
  const [message, setMessage] = useState<
    "success" | "removed" | "invalid" | "failed" | null
  >(null);

  async function upload(file: File) {
    if (operation.current) return;

    if (validateBusinessLogo(file)) {
      setMessage("invalid");
      return;
    }

    operation.current = true;
    setBusy(true);
    setMessage(null);

    try {
      await uploadBookLogo(book.id, file);
      setRevision((value) => value + 1);
      setMessage("success");
    } catch {
      setMessage("failed");
    } finally {
      operation.current = false;
      setBusy(false);
    }
  }

  async function remove() {
    if (operation.current) return;
    if (!window.confirm(e.confirm)) return;

    operation.current = true;
    setBusy(true);
    setMessage(null);

    try {
      await removeBookLogo(book.id);
      setRevision((value) => value + 1);
      setMessage("removed");
    } catch {
      setMessage("failed");
    } finally {
      operation.current = false;
      setBusy(false);
    }
  }

  return (
    <section className="my-5 rounded-2xl border border-[#DDE5DB] bg-white p-5">
      <h2 className="font-bold text-[#174D3B]">
        {t.logo}
      </h2>

      <div className="mt-4 flex flex-wrap items-center gap-4">
        <BookLogo
          bookId={book.id}
          bookType={book.book_type}
          icon={book.icon}
          color={book.color}
          size="xl"
          revision={revision}
        />

        <div className="min-w-0 flex-1">
          <p className="break-words font-semibold">
            {book.name}
          </p>

          <p className="mt-1 text-xs text-[#68786F]">
            {e.hint}
          </p>
        </div>
      </div>

      <input
        ref={input}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        disabled={busy}
        className="hidden"
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = "";
          if (file) void upload(file);
        }}
      />

      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          disabled={busy}
          onClick={() => input.current?.click()}
          className="flex items-center gap-2 rounded-xl bg-[#174D3B] px-4 py-3 text-sm font-semibold text-white disabled:opacity-50"
        >
          {busy
            ? <LoaderCircle size={18} className="animate-spin" />
            : <Upload size={18} />}
          {t.uploadLogo}
        </button>

        <button
          type="button"
          disabled={busy}
          onClick={() => void remove()}
          className="flex items-center gap-2 rounded-xl border border-red-200 px-4 py-3 text-sm text-red-700 disabled:opacity-50"
        >
          <Trash2 size={18} />
          {t.removeLogo}
        </button>
      </div>

      {message && (
        <p
          role="status"
          className={`mt-3 text-sm ${
            message === "failed" || message === "invalid"
              ? "text-red-700"
              : "text-[#174D3B]"
          }`}
        >
          {message === "failed"
            ? t.failed
            : e[message]}
        </p>
      )}
    </section>
  );
}