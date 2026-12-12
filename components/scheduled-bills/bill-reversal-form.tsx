"use client";

import { useState } from "react";
import { reversalTranslations } from "@/lib/scheduled-bills/reversal-translations";

type Props = {
  amount: number;
  language: "zh" | "en" | "ms";
  onCancel: () => void;
};

export default function BillReversalForm({
  amount,
  language,
  onCancel,
}: Props) {
  const t = reversalTranslations[language];
  const [reason, setReason] = useState("");

  return (
    <section className="space-y-4 rounded-2xl border border-red-200 bg-red-50/40 p-4">
      <h3 className="font-bold text-red-700">
        {t.reverse}
      </h3>

      <p className="text-xl font-bold tabular-nums">
        RM {amount.toFixed(2)}
      </p>

      <p className="text-sm text-gray-600">
        {t.warning}
      </p>

      <label className="block space-y-2 text-sm">
        <span>{t.reason}</span>

        <textarea
          value={reason}
          maxLength={500}
          rows={3}
          onChange={(e) => setReason(e.target.value)}
          className="w-full rounded-xl border border-gray-200 bg-white p-3"
        />
      </label>

      <p className="text-xs text-amber-700">
        {t.disabled}
      </p>

      <div className="flex gap-2">
        <button
          type="button"
          disabled
          className="flex-1 rounded-xl bg-red-600 p-3 text-sm font-medium text-white opacity-40"
        >
          {t.confirm}
        </button>

        <button
          type="button"
          onClick={onCancel}
          className="rounded-xl border border-gray-200 bg-white px-4 text-sm"
        >
          {t.cancel}
        </button>
      </div>
    </section>
  );
}
