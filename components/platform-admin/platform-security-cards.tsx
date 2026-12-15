import type {
  PlatformSecuritySummary,
} from "@/lib/platform-admin/security-summary";

import {
  platformAdminTranslations,
} from "@/lib/platform-admin/translations";

type Props = {
  summary: PlatformSecuritySummary;
  language: keyof typeof platformAdminTranslations;
};

export default function PlatformSecurityCards({
  summary,
  language,
}: Props) {
  const t = platformAdminTranslations[language];

  const cards = [
    {
      label: t.open,
      value: summary.open,
      warning: false,
    },
    {
      label: t.investigating,
      value: summary.investigating,
      warning: false,
    },
    {
      label: t.critical,
      value: summary.critical,
      warning: summary.critical > 0,
    },
    {
      label: t.high,
      value: summary.high,
      warning: summary.high > 0,
    },
    {
      label: t.last24Hours,
      value: summary.last24Hours,
      warning: false,
    },
  ];

  return (
    <section className="space-y-4">
      <h2 className="text-xl font-bold">
        {t.security}
      </h2>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        {cards.map(card => (
          <article
            key={card.label}
            className="rounded-2xl border p-4"
          >
            <p className="text-sm text-gray-500">
              {card.label}
            </p>

            <strong
              className={
                card.warning
                  ? "text-3xl text-red-700"
                  : "text-3xl text-emerald-700"
              }
            >
              {card.value}
            </strong>
          </article>
        ))}
      </div>
    </section>
  );
}
