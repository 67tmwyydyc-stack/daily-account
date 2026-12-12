"use client";

import { useEffect, useRef, useState } from "react";
import type { BillType } from "@/lib/scheduled-bills/config";
import type { BillTemplate } from "@/lib/scheduled-bills/recurring-config";

import {
  getBillTemplates,
  deactivateBillTemplate,
} from "@/lib/scheduled-bills/template-api";

const labels = {
  zh: {
    title: "常用账单管理",
    empty: "暂无常用账单",
    remove: "移除模板",
    confirm: "确定移除这个模板？已有账单不会受到影响。",
    failed: "操作失败，请刷新后重试。",
    loading: "加载中...",
    retry: "刷新",
  },
  en: {
    title: "Manage Bill Templates",
    empty: "No saved templates",
    remove: "Remove Template",
    confirm: "Remove this template? Existing bills will not be affected.",
    failed: "Operation failed. Refresh and try again.",
    loading: "Loading...",
    retry: "Refresh",
  },
  ms: {
    title: "Urus Templat Bil",
    empty: "Tiada templat",
    remove: "Buang Templat",
    confirm: "Buang templat ini? Bil sedia ada tidak akan terjejas.",
    failed: "Operasi gagal. Muat semula dan cuba lagi.",
    loading: "Memuatkan...",
    retry: "Muat Semula",
  },
} as const;

type Props = {
  bookId: string;
  billType: BillType;
  language: "zh" | "en" | "ms";
};

export default function BillTemplateManager(props: Props) {
  return (
    <Manager
      key={`${props.bookId}:${props.billType}`}
      {...props}
    />
  );
}

function Manager({ bookId, billType, language }: Props) {
  const t = labels[language];

  const [rows, setRows] = useState<BillTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [revision, setRevision] = useState(0);

  const running = useRef(false);

  useEffect(() => {
    let active = true;

    getBillTemplates(bookId, billType)
      .then((data) => {
        if (!active) return;
        setRows(data);
        setFailed(false);
        setLoading(false);
      })
      .catch(() => {
        if (!active) return;
        setRows([]);
        setFailed(true);
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [bookId, billType, revision]);

  function refresh() {
    setRows([]);
    setLoading(true);
    setRevision((n) => n + 1);
  }

  async function remove(template: BillTemplate) {
    if (running.current || !window.confirm(t.confirm)) return;

    running.current = true;
    setBusy(true);

    try {
      await deactivateBillTemplate(template);
    } catch {
      setFailed(true);
    } finally {
      running.current = false;
      setBusy(false);
      refresh();
    }
  }

  return (
    <section className="space-y-3 rounded-2xl border border-gray-200 bg-white p-4">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-bold">{t.title}</h2>

        <button
          type="button"
          disabled={busy || loading}
          onClick={refresh}
          className="text-sm text-emerald-700"
        >
          {t.retry}
        </button>
      </div>

      {failed && (
        <p role="alert" className="text-sm text-red-600">
          {t.failed}
        </p>
      )}

      {loading ? (
        <p className="text-sm text-gray-500">{t.loading}</p>
      ) : !failed && rows.length === 0 ? (
        <p className="text-sm text-gray-500">{t.empty}</p>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {rows.map((template) => (
            <article
              key={template.id}
              className="min-w-0 space-y-2 rounded-xl border border-gray-200 p-4"
            >
              <h3 className="break-words font-semibold">
                {template.title}
              </h3>

              <p className="break-words text-xs text-gray-500">
                {template.category}
              </p>

              <p className="text-lg font-bold text-[#174D3B]">
                RM {Number(template.amount).toFixed(2)}
              </p>

              <button
                type="button"
                disabled={busy || failed}
                onClick={() => void remove(template)}
                className="text-xs text-red-600 disabled:opacity-40"
              >
                {t.remove}
              </button>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
