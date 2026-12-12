"use client";

import { useEffect, useState } from "react";

import type { BillType } from "@/lib/scheduled-bills/config";
import type { BillTemplate } from "@/lib/scheduled-bills/recurring-config";
import { getBillTemplates } from "@/lib/scheduled-bills/template-api";
import { recurringTranslations } from "@/lib/scheduled-bills/recurring-translations";

type Props = {
  bookId: string;
  billType: BillType;
  language: "zh" | "en" | "ms";
  disabled?: boolean;
  onSelect: (template: BillTemplate) => void;
};

export default function BillTemplatePicker(props: Props) {
  return (
    <TemplateContent
      key={`${props.bookId}:${props.billType}`}
      {...props}
    />
  );
}

function TemplateContent({
  bookId,
  billType,
  language,
  disabled,
  onSelect,
}: Props) {
  const t = recurringTranslations[language];

  const [templates, setTemplates] = useState<BillTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;

    getBillTemplates(bookId, billType)
      .then((rows) => {
        if (!active) return;
        setTemplates(rows);
        setLoading(false);
      })
      .catch(() => {
        if (!active) return;
        setTemplates([]);
        setFailed(true);
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [bookId, billType]);

  if (failed) {
    return (
      <p role="alert" className="text-sm text-red-600">
        {t.failed}
      </p>
    );
  }

  if (loading || templates.length === 0) {
    return null;
  }

  return (
    <label className="block space-y-2 text-sm">
      <span className="font-medium">{t.useTemplate}</span>

      <select
        value=""
        disabled={disabled}
        onChange={(e) => {
          const template = templates.find(
            (item) => item.id === e.target.value
          );

          if (template) onSelect(template);
        }}
        className="w-full rounded-xl border border-gray-200 bg-white p-3"
      >
        <option value="">-- {t.templates} --</option>

        {templates.map((template) => (
          <option key={template.id} value={template.id}>
            {template.title} - RM {Number(template.amount).toFixed(2)}
          </option>
        ))}
      </select>
    </label>
  );
}
