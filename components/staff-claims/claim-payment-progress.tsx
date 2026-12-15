import {
  calculateClaimPaymentProgress,
} from "@/lib/staff-claims/payment-progress";

import {
  claimPaymentTranslations,
} from "@/lib/staff-claims/payment-translations";

type Props = {
  approvedCents: number;
  paidCents: number;
  language: "zh" | "en" | "ms";
};

function formatMoney(cents: number) {
  return new Intl.NumberFormat("en-MY", {
    style: "currency",
    currency: "MYR",
  }).format(cents / 100);
}

export default function ClaimPaymentProgress({
  approvedCents,
  paidCents,
  language,
}: Props) {
  const t = claimPaymentTranslations[language];

  const progress =
    calculateClaimPaymentProgress(
      approvedCents,
      paidCents
    );

  const statusLabel =
    progress.status === "paid"
      ? t.paidStatus
      : t[progress.status];

  return (
    <section className="rounded-2xl border border-emerald-200 bg-white p-4">
      <div className="flex items-center justify-between gap-3">
        <h3 className="font-semibold text-slate-900">
          {t.title}
        </h3>
        <span className="text-sm text-emerald-700">
          {statusLabel}
        </span>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <div>
          <p className="text-xs text-slate-500">
            {t.approved}
          </p>
          <p className="font-semibold text-slate-900">
            {formatMoney(approvedCents)}
          </p>
        </div>

        <div>
          <p className="text-xs text-slate-500">
            {t.paid}
          </p>
          <p className="font-semibold text-emerald-700">
            {formatMoney(paidCents)}
          </p>
        </div>

        <div className="col-span-2">
          <p className="text-xs text-slate-500">
            {t.outstanding}
          </p>
          <p className="text-xl font-bold text-slate-900">
            {formatMoney(progress.outstandingCents)}
          </p>
        </div>
      </div>

      <div
        className="mt-4 h-2 overflow-hidden rounded-full bg-slate-100"
        role="progressbar"
        aria-label={t.paid}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={progress.percentage}
      >
        <div
          className="h-full rounded-full bg-emerald-600"
          style={{
            width: `${progress.percentage}%`,
          }}
        />
      </div>

      <p className="mt-2 text-right text-xs text-slate-500">
        {progress.percentage}%
      </p>
    </section>
  );
}
