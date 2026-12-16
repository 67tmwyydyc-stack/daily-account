"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { STAFF_CLAIM_FEATURES } from "@/lib/staff-claims/config";

import { useLanguage } from "@/lib/language";

import LanguageSwitcher from "@/components/language-switcher";

import {
  claimPortalTranslations,
} from "@/lib/staff-claims/portal-translations";

type Props = {
  mode: "employee" | "company";
  children?: ReactNode;
};

export default function ClaimPortalShell({
  mode,
  children,
}: Props) {
  const { language } = useLanguage();
  const t = claimPortalTranslations[language];
  const employee = mode === "employee";

  const enabled = employee
    ? STAFF_CLAIM_FEATURES.employeePortal
    : STAFF_CLAIM_FEATURES.companyPortal;

  return (
    <main className="min-h-screen bg-[#F7F8F3] text-[#20382C]">
      <header className="border-b border-[#DDE5DB] bg-white">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-4">
          <Link
            href="/dashboard"
            prefetch={false}
            className="text-sm font-semibold text-[#174D3B]"
          >
            {t.back}
          </Link>

          <LanguageSwitcher />
        </div>
      </header>

      <div className="mx-auto max-w-5xl space-y-5 px-4 py-6">
        <section>
          <h1 className="text-2xl font-bold text-[#174D3B]">
            {employee
              ? t.employeeTitle
              : t.companyTitle}
          </h1>

          <p className="mt-2 text-sm text-slate-600">
            {employee
              ? t.employeeDescription
              : t.companyDescription}
          </p>
        </section>

        {enabled ? children : (
          <section
            role="status"
            className="rounded-2xl border border-[#DDE5DB] bg-white p-5"
          >
            <p className="font-medium">
              {t.unavailable}
            </p>
          </section>
        )}
      </div>
    </main>
  );
}
