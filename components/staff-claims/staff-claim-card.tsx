import type { StaffClaim } from "@/lib/staff-claims/types";

import {
  staffClaimTranslations,
} from "@/lib/staff-claims/translations";

import ClaimPaymentProgress from "./claim-payment-progress";

type Props = {
  claim: StaffClaim;
  language: "zh" | "en" | "ms";
};

function money(cents: number) {
  return new Intl.NumberFormat("en-MY", {
    style: "currency",
    currency: "MYR",
  }).format(cents / 100);
}

export default function StaffClaimCard({
  claim,
  language,
}: Props) {
  const t = staffClaimTranslations[language];

  const approved =
    claim.approvalStatus === "approved" ||
    claim.approvalStatus === "partially_approved";

  return (
    <article className="rounded-2xl border border-[#DDE5DB] bg-white p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs text-slate-500">
            {claim.expenseDate}
          </p>

          <h3 className="mt-1 break-words font-semibold text-[#174D3B]">
            {claim.category}
          </h3>
        </div>

        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs">
          {t[claim.approvalStatus]}
        </span>
      </div>

      <p className="mt-3 whitespace-pre-wrap break-words text-sm text-slate-600">
        {claim.purpose}
      </p>

      <div className="mt-4">
        <p className="text-xs text-slate-500">
          {t.requested}
        </p>
        <p className="text-xl font-bold text-slate-900">
          {money(claim.requestedCents)}
        </p>
      </div>

      {approved && (
        <div className="mt-4">
          <ClaimPaymentProgress
            approvedCents={claim.approvedCents}
            paidCents={claim.paidCents}
            language={language}
          />
        </div>
      )}
    </article>
  );
}
