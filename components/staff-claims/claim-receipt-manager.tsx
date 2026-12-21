"use client";

import { useEffect, useRef, useState } from "react";
import { useLanguage } from "@/lib/language";
import { STAFF_CLAIM_FEATURES } from "@/lib/staff-claims/config";
import { claimReceiptTranslations } from "@/lib/staff-claims/receipt-translations";
import { formatClaimStorageBytes } from "@/lib/staff-claims/receipt-storage-engine";
import { validateClaimReceiptSelection } from "@/lib/staff-claims/receipt-selection";
import type { ClaimReceiptItem } from "@/lib/staff-claims/receipt-list-normalize";
import {
  loadClaimReceipts,
  uploadClaimReceipt,
  removeClaimReceipt,
  claimReceiptDownloadUrl,
} from "@/lib/staff-claims/receipt-client";

type Props = {
  companyId: string;
  claimId: string;
  expectedUpdatedAt: string;
  employeeId: string;
  userId: string;
  approvalStatus: string;
  onChanged: () => void;
};

export default function ClaimReceiptManager(props: Props) {
  if (!STAFF_CLAIM_FEATURES.attachments) return null;

  return (
    <ReceiptPanel
      key={`${props.userId}:${props.companyId}:${props.claimId}`}
      {...props}
    />
  );
}

function ReceiptPanel({
  companyId,
  claimId,
  expectedUpdatedAt,
  employeeId,
  userId,
  approvalStatus,
  onChanged,
}: Props) {
  const { language } = useLanguage();
  const t = claimReceiptTranslations[language];

  const [snapshot, setSnapshot] = useState<{
    version: string;
    items: ClaimReceiptItem[] | null;
  } | null>(null);
  const [expanded, setExpanded] = useState(false);
  const [pending, setPending] = useState(false);
  const [unconfirmed, setUnconfirmed] = useState(false);
  const [invalid, setInvalid] = useState(false);
  const [selection, setSelection] = useState<{ version: string; file: File } | null>(null);
  const [revision, setRevision] = useState(0);
  const version = JSON.stringify([expectedUpdatedAt, approvalStatus, employeeId, revision]);
  const current = snapshot?.version === version ? snapshot : null;
  const items = current?.items ?? [];
  const loaded = !!current?.items;
  const loading = expanded && !current && !unconfirmed;
  const failed = current?.items === null || unconfirmed;
  const file = selection?.version === version ? selection.file : null;

  const locked = useRef(false);
  const attachmentId = useRef("");
  const inputRef = useRef<HTMLInputElement>(null);

  const scope = { companyId, claimId };

  const canEdit =
    employeeId === userId &&
    ["draft", "information_required"].includes(approvalStatus);

  useEffect(() => {
    if (!expanded || unconfirmed) return;

    const controller = new AbortController();

    loadClaimReceipts(
      { companyId, claimId },
      controller.signal
    )
      .then(result => {
        if (controller.signal.aborted) return;

        setSnapshot({ version, items: result });
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setSnapshot({ version, items: null });
        }
      });

    return () => controller.abort();
  }, [expanded, companyId, claimId, version, unconfirmed]);

  async function mutate(action: () => Promise<void>) {
    if (locked.current || failed || !loaded || !canEdit) return;

    locked.current = true;
    setPending(true);

    try {
      await action();
      setSnapshot(null);

      setSelection(null);
      attachmentId.current = "";

      if (inputRef.current) {
        inputRef.current.value = "";
      }

      setRevision(value => value + 1);
      onChanged();
    } catch {
      // Reloading metadata alone cannot confirm whether a write succeeded.
      setSnapshot(null);
      setSelection(null);
      setUnconfirmed(true);
    } finally {
      locked.current = false;
      setPending(false);
    }
  }

  async function upload() {
    if (!file) return;

    try {
      validateClaimReceiptSelection([file], items.length);
      setInvalid(false);
    } catch {
      setInvalid(true);
      return;
    }

    if (!attachmentId.current) {
      attachmentId.current = crypto.randomUUID();
    }

    await mutate(() =>
      uploadClaimReceipt(
        { ...scope, expectedUpdatedAt },
        attachmentId.current,
        file,
        items.length
      )
    );
  }

  return (
    <section className="space-y-3 rounded-xl border p-3">
      <button
        type="button"
        className="min-h-11 w-full text-left font-semibold"
        disabled={pending}
        onClick={() => {
          if (expanded) {
            setSelection(null);
            attachmentId.current = "";
            setInvalid(false);
            setSnapshot(null);
          }
          setExpanded(value => !value);
        }}
      >
        {expanded ? "-" : "+"} {t.title}
      </button>

      {expanded && (
        <>
          {loading && <p className="text-sm">...</p>}

          {loaded && items.length === 0 && (
            <p className="text-sm text-slate-500">{t.empty}</p>
          )}

          {loaded && items.map(item => (
            <div
              key={item.id}
              className="flex flex-wrap items-center gap-2 rounded-lg border p-3"
            >
              <div className="min-w-0 flex-1">
                <p className="break-all text-sm font-medium">
                  {item.originalName}
                </p>
                <p className="text-xs text-slate-500">
                  {formatClaimStorageBytes(item.sizeBytes)}
                </p>
              </div>

              <a
                href={claimReceiptDownloadUrl(scope, item.id)}
                download
                className="rounded-lg border px-3 py-2 text-sm"
              >
                {t.download}
              </a>

              {canEdit && (
                <button
                  type="button"
                  disabled={pending || failed || loading}
                  className="rounded-lg border px-3 py-2 text-sm text-red-700"
                  onClick={() => {
                    if (!window.confirm(t.confirmRemove)) return;

                    void mutate(() =>
                      removeClaimReceipt(
                        { ...scope, expectedUpdatedAt },
                        item.id
                      )
                    );
                  }}
                >
                  {t.remove}
                </button>
              )}
            </div>
          ))}

          {canEdit && loaded && items.length < 10 && (
            <div className="space-y-2">
              <input
                ref={inputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,application/pdf"
                disabled={pending || failed || loading}
                onChange={event => {
                  const selected = event.target.files?.[0];
                  setSelection(selected ? { version, file: selected } : null);
                  attachmentId.current = "";
                  setInvalid(false);
                }}
                className="block w-full text-sm"
              />

              <button
                type="button"
                disabled={!file || pending || failed || loading}
                onClick={() => void upload()}
                className="min-h-11 rounded-xl bg-emerald-700 px-4 text-white disabled:opacity-40"
              >
                {pending ? t.uploading : t.add}
              </button>

              <p className="text-xs text-slate-500">
                {t.maxSize} / {t.maxFiles}
              </p>

              <p className="text-xs text-slate-500">
                {t.allowedTypes}
              </p>
            </div>
          )}

          {!canEdit && (
            <p className="text-xs text-slate-500">{t.locked}</p>
          )}

          {invalid && (
            <p role="alert" className="text-sm text-red-700">
              {t.uploadFailed}: {t.allowedTypes}, {t.maxSize}
            </p>
          )}

          {failed && (
            <div role="alert" className="space-y-2 text-red-700">
              <p>{unconfirmed ? t.changeUnconfirmed : t.loadFailed}</p>

              <button
                type="button"
                className="rounded-lg border px-3 py-2"
                onClick={() => window.location.reload()}
              >
                {language === "zh" ? "刷新确认结果" :
                 language === "ms" ? "Muat semula" :
                 "Refresh to confirm"}
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
