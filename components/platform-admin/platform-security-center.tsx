import type {
  PlatformSecuritySummary,
} from "@/lib/platform-admin/security-summary";

import type {
  PlatformSecurityEvent,
} from "@/lib/platform-admin/security-event-types";

import {
  platformAdminTranslations,
} from "@/lib/platform-admin/translations";

import PlatformSecurityCards from "./platform-security-cards";
import PlatformSecurityEventList from "./platform-security-event-list";

type Props = {
  summary: PlatformSecuritySummary;
  events: PlatformSecurityEvent[];
  language: "zh" | "en" | "ms";
};

export default function PlatformSecurityCenter({
  summary,
  events,
  language,
}: Props) {
  const t = platformAdminTranslations[language];

  return (
    <main className="mx-auto max-w-7xl space-y-6 p-4">
      <h1 className="text-2xl font-bold">
        {t.title}
      </h1>

      <PlatformSecurityCards
        summary={summary}
        language={language}
      />

      <PlatformSecurityEventList
        events={events}
        language={language}
      />
    </main>
  );
}
