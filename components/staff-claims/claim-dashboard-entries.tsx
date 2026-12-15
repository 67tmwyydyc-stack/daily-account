import Link from "next/link";

import {
  STAFF_CLAIM_FEATURES,
} from "@/lib/staff-claims/config";

import {
  claimPortalTranslations,
} from "@/lib/staff-claims/portal-translations";

type Props = {
  language: "zh" | "en" | "ms";
};

export default function ClaimDashboardEntries({
  language,
}: Props) {
  const t = claimPortalTranslations[language];

  return (
    <section className="grid gap-3 sm:grid-cols-2 empty:hidden">
      {STAFF_CLAIM_FEATURES.employeePortal && (
        <Link
          href="/my-claims"
          prefetch={false}
          className="rounded-2xl border border-[#DDE5DB] bg-white p-5 transition hover:bg-[#EDF2EB]"
        >
          <h2 className="font-bold text-[#174D3B]">
            {t.employeeTitle}
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            {t.employeeDescription}
          </p>
        </Link>
      )}

      {STAFF_CLAIM_FEATURES.companyPortal && (
        <Link
          href="/company-claims"
          prefetch={false}
          className="rounded-2xl border border-[#DDE5DB] bg-white p-5 transition hover:bg-[#EDF2EB]"
        >
          <h2 className="font-bold text-[#174D3B]">
            {t.companyTitle}
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            {t.companyDescription}
          </p>
        </Link>
      )}
    </section>
  );
}
