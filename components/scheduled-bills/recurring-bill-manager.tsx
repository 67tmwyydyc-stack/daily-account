"use client";

import { useEffect, useRef, useState } from "react";

import type {
  BillType,
} from "@/lib/scheduled-bills/config";

import type {
  BillTemplate,
  RecurringBillRule,
} from "@/lib/scheduled-bills/recurring-config";

import { getRecurringRules } from "@/lib/scheduled-bills/recurring-api";
import { getBillTemplates } from "@/lib/scheduled-bills/template-api";
import { toggleRecurringBill } from "@/lib/scheduled-bills/recurring-creation-api";
import RecurringBillCard from "./recurring-bill-card";

const labels = {
  zh: {
    title: "重复账单管理",
    empty: "暂无重复账单",
    loading: "加载中...",
    failed: "操作失败，请刷新后重试。",
    refresh: "刷新",
    confirm: "确定更改重复账单状态？已有账单不会被删除。",
  },
  en: {
    title: "Recurring Bills",
    empty: "No recurring bills",
    loading: "Loading...",
    failed: "Operation failed. Refresh and try again.",
    refresh: "Refresh",
    confirm: "Change recurring status? Existing bills will remain.",
  },
  ms: {
    title: "Bil Berulang",
    empty: "Tiada bil berulang",
    loading: "Memuatkan...",
    failed: "Operasi gagal. Muat semula dan cuba lagi.",
    refresh: "Muat Semula",
    confirm: "Tukar status bil berulang? Bil sedia ada dikekalkan.",
  },
} as const;

type Props = {
  bookId: string;
  billType: BillType;
  language: "zh" | "en" | "ms";
};

export default function RecurringBillManager(props: Props) {
  return (
    <Manager
      key={`${props.bookId}:${props.billType}`}
      {...props}
    />
  );
}

function Manager({ bookId, billType, language }: Props) {
  const t = labels[language];

  const [rules, setRules] = useState<RecurringBillRule[]>([]);
  const [templates, setTemplates] = useState<BillTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [revision, setRevision] = useState(0);

  const running = useRef(false);

  useEffect(() => {
    let active = true;

    Promise.all([
      getRecurringRules(bookId),
      getBillTemplates(bookId, billType),
    ])
      .then(([nextRules, nextTemplates]) => {
        if (!active) return;
        setRules(nextRules);
        setTemplates(nextTemplates);
        setLoading(false);
      })
      .catch(() => {
        if (!active) return;
        setRules([]);
        setTemplates([]);
        setFailed(true);
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [bookId, billType, revision]);

  function refresh() {
    setFailed(false);
    setLoading(true);
    setRules([]);
    setTemplates([]);
    setRevision((n) => n + 1);
  }

  async function toggle(rule: RecurringBillRule) {
    if (running.current || !window.confirm(t.confirm)) return;

    running.current = true;
    setBusy(true);
    setFailed(false);

    try {
      const updated = await toggleRecurringBill(rule);

      setRules((current) =>
        current.map((item) =>
          item.id === updated.id ? updated : item
        )
      );
    } catch {
      setFailed(true);
    } finally {
      running.current = false;
      setBusy(false);
    }
  }

  const rows = rules.flatMap((rule) => {
    const template = templates.find(
      (item) => item.id === rule.template_id
    );

    return template ? [{ rule, template }] : [];
  });

  return (
    <section className="space-y-4 rounded-2xl border border-gray-200 bg-white p-4">
      <div className="flex items-center justify-between">
        <h2 className="font-bold">{t.title}</h2>

        <button
          type="button"
          disabled={busy || loading}
          onClick={refresh}
          className="text-sm text-emerald-700"
        >
          {t.refresh}
        </button>
      </div>

      {failed && (
        <p role="alert" className="text-sm text-red-600">
          {t.failed}
        </p>
      )}

      {loading ? (
        <p className="text-sm text-gray-500">{t.loading}</p>
      ) : rows.length === 0 ? (
        <p className="text-sm text-gray-500">{t.empty}</p>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {rows.map(({ rule, template }) => (
            <RecurringBillCard
              key={rule.id}
              rule={rule}
              template={template}
              language={language}
              busy={busy || failed}
              onToggle={() => void toggle(rule)}
            />
          ))}
        </div>
      )}
    </section>
  );
}
