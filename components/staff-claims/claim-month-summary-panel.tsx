import type {
  ClaimMonthSummary,
} from "@/lib/staff-claims/month-summary-normalize";

import {
  claimMonthTranslations,
} from "@/lib/staff-claims/month-summary-translations";

type Props = {
  summary: ClaimMonthSummary;
  language: keyof typeof claimMonthTranslations;
};

const currency = new Intl.NumberFormat("en-MY", {
  style: "currency",
  currency: "MYR",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export default function ClaimMonthSummaryPanel({
  summary,
  language,
}: Props) {
  const t = claimMonthTranslations[language];

  const cards = [
    {
      label: t.requested,
      cents: summary.requestedCents,
    },
    {
      label: t.approved,
      cents: summary.approvedCents,
    },
    {
      label: t.paid,
      cents: summary.paidCents,
    },
    {
      label: t.outstanding,
      cents: summary.outstandingCents,
    },
  ];

  return (
    <section className="space-y-4 rounded-2xl border p-4">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold">{t.title}</h2>
        <span className="text-sm">
          {summary.month.slice(0, 7)}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {cards.map((card) => (
          <div
            key={card.label}
            className="min-w-0 rounded-xl border p-3"
          >
            <p className="text-xs text-gray-500">
              {card.label}
            </p>
            <p className="mt-2 break-words text-lg font-semibold text-emerald-600">
              {currency.format(card.cents / 100)}
            </p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-3 text-sm">
        <p>{t.totalClaims}: {summary.claimCount}</p>
        <p>{t.submitted}: {summary.submittedCount}</p>
        <p>
          {t.informationRequired}:{" "}
          {summary.informationRequiredCount}
        </p>
        <p>{t.rejected}: {summary.rejectedCount}</p>
      </div>

      {summary.claimCount === 0 && (
        <p className="text-sm text-gray-500">
          {t.empty}
        </p>
      )}
    </section>
  );
}
