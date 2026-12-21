"use client";

import {
  useEffect,
  useRef,
  useState,
} from "react";

import {
  Camera,
  Images,
  FileUp,
  FileText,
  Image as ImageIcon,
  Paperclip,
  Eye,
  Trash2,
  LoaderCircle,
  RefreshCw,
} from "lucide-react";

import { useLanguage } from "@/lib/language";

import {
  formatAttachmentSize,
  isImageAttachment,
  type TransactionAttachment,
} from "@/lib/attachments/config";

import {
  getAttachments,
  uploadAttachment,
  getAttachmentPreviewUrl,
  removeAttachment,
} from "@/lib/attachments/api";

import {
  compressAttachment,
} from "@/lib/attachments/compression";

const translations = {
  en: {
    title: "Attachments",
    camera: "Camera",
    gallery: "Gallery",
    pdf: "PDF",
    empty: "No attachments yet.",
    loading: "Loading attachments...",
    uploading: "Uploading",
    processing: "Processing...",
    preview: "Preview",
    remove: "Remove",
    confirmRemove: "Remove this attachment?",
    error: "Operation failed. Please try again.",
    partialError: "Some files failed to upload.",
    loadError: "Unable to load attachments.",
    refresh: "Refresh",
    locked: "Attachments are locked.",
    hint: "Private storage. Photos are compressed automatically.",
    limit: "Select up to 10 files at a time.",
    files: "files",
    popup: "Please allow pop-ups to preview files.",
  },

  zh: {
    title: "账单附件",
    camera: "拍照",
    gallery: "相册",
    pdf: "PDF",
    empty: "暂时没有附件。",
    loading: "正在读取附件...",
    uploading: "正在上传",
    processing: "处理中...",
    preview: "预览",
    remove: "删除",
    confirmRemove: "确定删除这个附件？",
    error: "操作失败，请重试。",
    partialError: "部分文件上传失败。",
    loadError: "无法读取附件。",
    refresh: "刷新",
    locked: "附件已锁定，无法修改。",
    hint: "私人储存，照片自动压缩。",
    limit: "每次最多选择10个文件。",
    files: "个文件",
    popup: "请允许弹出窗口以预览文件。",
  },

  ms: {
    title: "Lampiran",
    camera: "Kamera",
    gallery: "Galeri",
    pdf: "PDF",
    empty: "Tiada lampiran.",
    loading: "Memuatkan lampiran...",
    uploading: "Memuat naik",
    processing: "Sedang diproses...",
    preview: "Pratonton",
    remove: "Padam",
    confirmRemove: "Padam lampiran ini?",
    error: "Operasi gagal. Sila cuba lagi.",
    partialError: "Sesetengah fail gagal dimuat naik.",
    loadError: "Gagal memuatkan lampiran.",
    refresh: "Muat semula",
    locked: "Lampiran telah dikunci.",
    hint: "Storan peribadi. Foto dimampatkan secara automatik.",
    limit: "Pilih maksimum 10 fail pada satu masa.",
    files: "fail",
    popup: "Benarkan tetingkap timbul untuk pratonton.",
  },
};

interface AttachmentPanelProps {
  bookId: string;
  transactionId: string;
  locked?: boolean;
  onBusyChange?: (busy: boolean) => void;
}

export default function AttachmentPanel({
  bookId,
  transactionId,
  locked = false,
  onBusyChange,
}: AttachmentPanelProps) {
  const { language } = useLanguage();

  const t = translations[language];

  const [attachments, setAttachments] =
    useState<TransactionAttachment[]>([]);

  const [loading, setLoading] = useState(true);

  const [loadFailed, setLoadFailed] =
    useState(false);

  const [busy, setBusy] = useState(false);

  const [message, setMessage] = useState("");

  const [progress, setProgress] = useState("");

  const [reload, setReload] = useState(0);

  const generation = useRef(0);
  const operation = useRef(false);

  const cameraRef =
    useRef<HTMLInputElement>(null);

  const galleryRef =
    useRef<HTMLInputElement>(null);

  const pdfRef =
    useRef<HTMLInputElement>(null);

  useEffect(() => {
    const counter = generation;
    async function load() {
      const current = ++counter.current;
      if (document.hidden || !navigator.onLine) {
        setAttachments([]);
        setLoading(true);
        return;
      }
      try {
        const records = await getAttachments(bookId, transactionId);
        if (current === counter.current) {
          setAttachments(records);
          setLoadFailed(false);
        }
      } catch {
        if (current === counter.current) {
          setAttachments([]);
          setLoadFailed(true);
        }
      } finally {
        if (current === counter.current && !document.hidden && navigator.onLine) setLoading(false);
      }
    }

    void load();
    window.addEventListener("offline", load);
    window.addEventListener("online", load);
    document.addEventListener("visibilitychange", load);
    return () => {
      counter.current++;
      window.removeEventListener("offline", load);
      window.removeEventListener("online", load);
      document.removeEventListener("visibilitychange", load);
    };
  }, [bookId, transactionId, reload]);

  function beginOperation() {
    operation.current = true;
    setBusy(true);
    setMessage("");
    onBusyChange?.(true);
  }

  function endOperation() {
    operation.current = false;
    setBusy(false);
    setProgress("");
    onBusyChange?.(false);
  }

  function refresh() {
    if (operation.current) return;

    setAttachments([]);
    setLoading(true);
    setLoadFailed(false);
    setReload((value) => value + 1);
  }

  async function handleFiles(
    files: FileList | null
  ) {
    if (
      !files ||
      files.length === 0 ||
      locked ||
      loading ||
      loadFailed ||
      operation.current
    ) {
      return;
    }

    const currentGeneration = generation.current;
    const selected = Array.from(files);

    if (selected.length > 10) {
      setMessage(t.limit);
      return;
    }

    beginOperation();

    let failed = 0;

    try {
      for (
        let index = 0;
        index < selected.length;
        index++
      ) {
        if (generation.current !== currentGeneration || document.hidden || !navigator.onLine) {
          failed += selected.length - index;
          break;
        }
        setProgress(
          `${t.uploading} ${index + 1}/${selected.length}`
        );

        try {
          const file =
            await compressAttachment(
              selected[index]
            );

          if (generation.current !== currentGeneration || document.hidden || !navigator.onLine) {
            failed += selected.length - index;
            break;
          }
          const attachment =
            await uploadAttachment(
              bookId,
              transactionId,
              file
            );

          if (generation.current !== currentGeneration) continue;
          setAttachments((current) => [
            attachment,
            ...current.filter(
              (item) =>
                item.id !== attachment.id
            ),
          ]);
        } catch {
          failed++;
        }
      }

      if (failed > 0) {
        setMessage(
          `${t.partialError} (${failed}/${selected.length})`
        );
      }
    } finally {
      endOperation();
      refresh();
    }
  }

  async function handlePreview(
    attachment: TransactionAttachment
  ) {
    if (operation.current || loading) {
      return;
    }

    const version = generation.current;
    const previewWindow = window.open(
      "about:blank",
      "_blank"
    );

    if (!previewWindow) {
      setMessage(t.popup);
      return;
    }

    previewWindow.opener = null;

    beginOperation();

    try {
      const url =
        await getAttachmentPreviewUrl(
          bookId, transactionId,
          attachment.id
        );

      const parsedUrl = new URL(url);

      if (generation.current !== version || document.hidden || !navigator.onLine ||
          previewWindow.closed || parsedUrl.protocol !== "https:") {
        throw new Error("INVALID_PREVIEW_URL");
      }

      previewWindow.location.replace(url);
    } catch {
      previewWindow.close();
      setMessage(t.error);
    } finally {
      endOperation();
    }
  }

  async function handleRemove(
    attachment: TransactionAttachment
  ) {
    if (
      locked ||
      loading ||
      loadFailed ||
      operation.current
    ) {
      return;
    }

    if (!window.confirm(t.confirmRemove)) {
      return;
    }

    beginOperation();

    try {
      await removeAttachment(
        attachment.id
      );

      setAttachments((current) =>
        current.filter(
          (item) =>
            item.id !== attachment.id
        )
      );
    } catch {
      setMessage(t.error);
    } finally {
      endOperation();
      refresh();
    }
  }

  const uploadDisabled =
    locked ||
    busy ||
    loading ||
    loadFailed;

  const uploadButtonClass =
    "flex flex-col items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-2 py-4 text-sm font-medium text-[#174D3B] transition hover:bg-green-50 disabled:cursor-not-allowed disabled:opacity-40";

  return (
    <section className="space-y-4 rounded-2xl border border-gray-200 bg-[#F7F8F3] p-4">

      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Paperclip
            size={19}
            className="text-[#174D3B]"
          />

          <h3 className="font-semibold text-gray-900">
            {t.title}
          </h3>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs text-gray-500">
            {attachments.length} {t.files}
          </span>

          <button
            type="button"
            title={t.refresh}
            aria-label={t.refresh}
            disabled={busy || loading}
            onClick={refresh}
            className="mobile-touch-target inline-flex items-center justify-center rounded-lg p-2 text-gray-500 hover:bg-gray-200 disabled:opacity-40"
          >
            <RefreshCw
              size={16}
              className={
                loading ? "animate-spin" : ""
              }
            />
          </button>
        </div>
      </div>

      <input
        ref={cameraRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        capture="environment"
        className="hidden"
        disabled={uploadDisabled}
        onChange={(event) => {
          void handleFiles(
            event.currentTarget.files
          );

          event.currentTarget.value = "";
        }}
      />

      <input
        ref={galleryRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        className="hidden"
        disabled={uploadDisabled}
        onChange={(event) => {
          void handleFiles(
            event.currentTarget.files
          );

          event.currentTarget.value = "";
        }}
      />

      <input
        ref={pdfRef}
        type="file"
        accept="application/pdf,.pdf"
        multiple
        className="hidden"
        disabled={uploadDisabled}
        onChange={(event) => {
          void handleFiles(
            event.currentTarget.files
          );

          event.currentTarget.value = "";
        }}
      />

      {!locked && (
        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            disabled={uploadDisabled}
            className={uploadButtonClass}
            onClick={() =>
              cameraRef.current?.click()
            }
          >
            <Camera size={24} />
            {t.camera}
          </button>

          <button
            type="button"
            disabled={uploadDisabled}
            className={uploadButtonClass}
            onClick={() =>
              galleryRef.current?.click()
            }
          >
            <Images size={24} />
            {t.gallery}
          </button>

          <button
            type="button"
            disabled={uploadDisabled}
            className={uploadButtonClass}
            onClick={() =>
              pdfRef.current?.click()
            }
          >
            <FileUp size={24} />
            {t.pdf}
          </button>
        </div>
      )}

      {locked && (
        <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
          {t.locked}
        </p>
      )}

      {busy && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-lg bg-green-50 p-3 text-sm text-[#174D3B]"
        >
          <LoaderCircle
            size={18}
            className="animate-spin"
          />

          {progress || t.processing}
        </div>
      )}

      {message && (
        <p
          role="alert"
          className="rounded-lg bg-red-50 p-3 text-sm text-red-700"
        >
          {message}
        </p>
      )}

      {loading ? (
        <p role="status" className="py-3 text-center text-sm text-gray-500">
          {t.loading}
        </p>
      ) : loadFailed ? (
        <p role="alert" className="py-3 text-center text-sm text-red-600">
          {t.loadError}
        </p>
      ) : attachments.length === 0 ? (
        <p className="py-3 text-center text-sm text-gray-500">
          {t.empty}
        </p>
      ) : (
        <div className="space-y-2">
          {attachments.map((attachment) => (
            <div
              key={attachment.id}
              className="flex items-center gap-3 rounded-xl border border-gray-200 bg-white p-3"
            >
              {isImageAttachment(
                attachment.mime_type
              ) ? (
                <ImageIcon
                  size={24}
                  className="shrink-0 text-[#174D3B]"
                />
              ) : (
                <FileText
                  size={24}
                  className="shrink-0 text-[#174D3B]"
                />
              )}

              <div className="min-w-0 flex-1">
                <p
                  title={attachment.file_name}
                  className="truncate text-sm font-medium text-gray-900"
                >
                  {attachment.file_name}
                </p>

                <p className="text-xs text-gray-500">
                  {formatAttachmentSize(
                    attachment.file_size
                  )}
                </p>
              </div>

              <button
                type="button"
                title={t.preview}
                aria-label={t.preview + ": " + attachment.file_name}
                disabled={busy || loading}
                onClick={() =>
                  void handlePreview(attachment)
                }
                className="mobile-touch-target inline-flex items-center justify-center rounded-lg p-2 text-[#174D3B] hover:bg-green-50 disabled:opacity-40"
              >
                <Eye size={19} />
              </button>

              {!locked && (
                <button
                  type="button"
                  title={t.remove}
                  aria-label={t.remove + ": " + attachment.file_name}
                  disabled={uploadDisabled}
                  onClick={() =>
                    void handleRemove(attachment)
                  }
                  className="mobile-touch-target inline-flex items-center justify-center rounded-lg p-2 text-red-500 hover:bg-red-50 disabled:opacity-40"
                >
                  <Trash2 size={19} />
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      <p className="text-xs leading-relaxed text-gray-500">
        {t.hint}
      </p>

    </section>
  );
}