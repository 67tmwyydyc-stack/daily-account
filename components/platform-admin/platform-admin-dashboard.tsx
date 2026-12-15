"use client";

import { useState } from "react";

import type {
  PlatformSecuritySummary,
} from "@/lib/platform-admin/security-summary";

import type {
  PlatformSecurityEvent,
} from "@/lib/platform-admin/security-event-types";

import type {
  PlatformSecurityHealth,
} from "@/lib/platform-admin/security-health";

import type {
  PlatformAnalyticsPublication,
} from "@/lib/platform-admin/analytics-types";

import {
  platformAdminTranslations,
} from "@/lib/platform-admin/translations";

import PlatformSecurityCards from "./platform-security-cards";
import PlatformSecurityEventList from "./platform-security-event-list";
import PlatformSecurityHealthPanel from "./platform-security-health-panel";
import PlatformAnalyticsPanel from "./platform-analytics-panel";

type Language = "zh" | "en" | "ms";

type Props = {
  security: {
    summary: PlatformSecuritySummary;
    events: PlatformSecurityEvent[];
    health: PlatformSecurityHealth;
  } | null;
  analytics: PlatformAnalyticsPublication[] | null;
};

export default function PlatformAdminDashboard({
  security,
  analytics,
}: Props) {
  const [language, setLanguage] =
    useState<Language>("en");

  const t = platformAdminTranslations[language];

  return (
    <main className="mx-auto max-w-7xl space-y-6 p-4 sm:p-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-emerald-700">
            Daily Account
          </p>

          <h1 className="text-2xl font-bold">
            {t.title}
          </h1>
        </div>

        <select
          aria-label="Language"
          value={language}
          onChange={event => {
            const value = event.target.value;

            if (
              value === "zh" ||
              value === "en" ||
              value === "ms"
            ) {
              setLanguage(value);
            }
          }}
          className="rounded-xl border p-3"
        >
          <option value="en">English</option>
          <option value="zh">中文</option>
          <option value="ms">Bahasa Melayu</option>
        </select>
      </header>

      {security !== null && (
        <>
          <PlatformSecurityCards
            summary={security.summary}
            language={language}
          />

          <PlatformSecurityHealthPanel
            health={security.health}
            language={language}
          />

          <PlatformSecurityEventList
            events={security.events}
            language={language}
          />
        </>
      )}

      {analytics !== null && (
        <PlatformAnalyticsPanel
          items={analytics}
          language={language}
        />
      )}

      {security === null && analytics === null && (
        <p className="rounded-xl border p-5">
          {t.unavailable}
        </p>
      )}
    </main>
  );
}
