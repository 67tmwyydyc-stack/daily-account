import type {
  FixedExpenseRecord,
} from "@/lib/fixed-expenses/normalize";

import {
  fixedExpenseTranslations,
} from "@/lib/fixed-expenses/translations";

import {
  formatFinancialCents,
} from "@/lib/financial-calendar/money";

const labels = {
  zh: {
    title: "固定开销项目",
    linked: "关联循环账单",
    manual: "手动设定",
    active: "启用",
    inactive: "停用",
  },
  en: {
    title: "Fixed Expense Items",
    linked: "Linked Recurring Bill",
    manual: "Manual",
    active: "Active",
    inactive: "Inactive",
  },
  ms: {
    title: "Item Perbelanjaan Tetap",
    linked: "Bil Berulang Dipautkan",
    manual: "Manual",
    active: "Aktif",
    inactive: "Tidak Aktif",
  },
} as const;

export default function FixedExpenseList({
  items,
  language,
}: {
  items: FixedExpenseRecord[];
  language: "zh" | "en" | "ms";
}) {
  const t = fixedExpenseTranslations[language];
  const l = labels[language];

  return (
    <section className="space-y-3">
      <h2 className="font-semibold">{l.title}</h2>

      {items.map(item => (
        <div
          key={item.id}
          className="space-y-2 rounded-xl border bg-white p-4 text-slate-900"
        >
          <div className="flex flex-wrap justify-between gap-2">
            <strong className="break-all">
              {item.title}
            </strong>

            <span className={`text-xs ${
              item.active
                ? "text-emerald-700"
                : "text-slate-500"
            }`}>
              {item.active ? l.active : l.inactive}
            </span>
          </div>

          <p className="text-lg font-bold">
            {formatFinancialCents(item.amountCents)}
          </p>

          <p className="text-sm text-slate-500">
            {item.frequency === "monthly"
              ? t.monthlyFrequency
              : t[item.frequency]}
          </p>

          <p className="break-all text-sm">
            {item.category}
          </p>

          <p className="text-xs text-slate-500">
            {item.recurringRuleId
              ? l.linked
              : l.manual}
          </p>
        </div>
      ))}

      {items.length === 0 && (
        <p className="rounded-xl border border-dashed p-5 text-center text-sm">
          {t.empty}
        </p>
      )}
    </section>
  );
}
