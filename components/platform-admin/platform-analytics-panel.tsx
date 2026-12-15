import type {
  PlatformAnalyticsPublication,
} from "@/lib/platform-admin/analytics-types";

import {
  analyticsTranslations,
} from "@/lib/platform-admin/analytics-translations";

type Props = {
  items: PlatformAnalyticsPublication[];
  language: keyof typeof analyticsTranslations;
};

export default function PlatformAnalyticsPanel({
  items,
  language,
}: Props) {
  const t = analyticsTranslations[language];

  return (
    <section className="space-y-4">
      <h2 className="text-xl font-bold">
        {t.title}
      </h2>

      <p className="text-sm text-gray-500">
        {t.privacy}
      </p>

      {items.length === 0 && (
        <div className="rounded-2xl border p-5">
          {t.empty}
        </div>
      )}

      <div className="grid gap-3 md:grid-cols-2">
        {items.map(item => (
          <article
            key={`${item.periodMonth}:${item.metricCode}`}
            className="space-y-2 rounded-2xl border p-5"
          >
            <p className="text-sm text-gray-500">
              {item.periodMonth.slice(0,7)}
            </p>

            <h3 className="font-semibold">
              {t[item.metricCode]}
            </h3>

            <strong className="text-3xl text-emerald-700">
              {item.valueBand}
            </strong>
          </article>
        ))}
      </div>
    </section>
  );
}
