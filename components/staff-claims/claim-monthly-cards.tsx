import type {
  MonthlyClaimSummary,
} from "@/lib/staff-claims/monthly-summary";

import {
  staffClaimTranslations,
} from "@/lib/staff-claims/translations";

type Props = {
  summary: MonthlyClaimSummary;
  language: "zh" | "en" | "ms";
};

function money(cents: number) {
  return new Intl.NumberFormat("en-MY", {
    style: "currency",
    currency: "MYR",
  }).format(cents / 100);
}

export default function ClaimMonthlyCards({
  summary,
  language,
}: Props) {
  const t = staffClaimTranslations[language];

  const cards = [
    {
      label: t.requested,
      value: money(summary.requestedCents),
    },
    {
      label: t.approvedAmount,
      value: money(summary.approvedCents),
    },
    {
      label: t.paidAmount,
      value: money(summary.paidCents),
    },
    {
      label: t.outstanding,
      value: money(summary.outstandingCents),
    },
  ];

  return (
    <section className="grid grid-cols-2 gap-3">
      {cards.map(card => (
        <div
          key={card.label}
          className="min-w-0 rounded-2xl border border-[#DDE5DB] bg-white p-4"
        >
          <p className="text-xs text-slate-500">
            {card.label}
          </p>
          <p className="mt-2 break-words text-lg font-bold text-[#174D3B]">
            {card.value}
          </p>
        </div>
      ))}
    </section>
  );
}
