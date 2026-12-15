import type {
  PlatformSecurityEvent,
} from "@/lib/platform-admin/security-event-types";

import {
  securityEventTranslations,
} from "@/lib/platform-admin/security-event-translations";

type Props = {
  events: PlatformSecurityEvent[];
  language: keyof typeof securityEventTranslations;
};

export default function PlatformSecurityEventList({
  events,
  language,
}: Props) {
  const t = securityEventTranslations[language];

  const locale =
    language === "zh" ? "zh-MY" :
    language === "ms" ? "ms-MY" : "en-MY";

  const formatter = new Intl.DateTimeFormat(
    locale,
    {
      dateStyle: "medium",
      timeStyle: "medium",
      timeZone: "Asia/Kuala_Lumpur",
    }
  );

  return (
    <section className="space-y-4">
      <h2 className="text-xl font-bold">
        {t.title}
      </h2>

      {events.length === 0 && (
        <p className="rounded-xl border p-4">
          {t.empty}
        </p>
      )}

      {events.map(event => (
        <article
          key={event.id}
          className="space-y-3 rounded-2xl border p-4"
        >
          <div className="flex flex-wrap justify-between gap-2">
            <strong className="break-all">
              {event.eventCode}
            </strong>

            <span className={
              event.severity === "critical"
                ? "rounded-full bg-red-100 px-3 py-1 text-sm text-red-800"
                : event.severity === "high"
                  ? "rounded-full bg-amber-100 px-3 py-1 text-sm text-amber-800"
                  : "rounded-full bg-gray-100 px-3 py-1 text-sm text-gray-700"
            }>
              {t[event.severity]}
            </span>
          </div>

          <div className="flex justify-between text-sm">
            <span>{t[event.source]}</span>
            <strong>{t[event.status]}</strong>
          </div>

          <div className="flex justify-between text-sm">
            <span>{t.occurrences}</span>
            <strong>{event.occurrenceCount}</strong>
          </div>

          <p className="text-xs text-gray-500">
            {t.lastSeen}: {
              formatter.format(
                new Date(event.lastSeenAt)
              )
            }
          </p>
        </article>
      ))}
    </section>
  );
}
