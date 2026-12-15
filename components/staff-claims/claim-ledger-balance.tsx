import {
  calculateClaimPostingBalance,
} from "@/lib/staff-claims/ledger-balance";

import {
  claimLedgerTranslations,
} from "@/lib/staff-claims/ledger-translations";

type Props = {
  paidCents: number;
  postedCents: number;
  language: "zh" | "en" | "ms";
};

function formatMoney(cents: number) {
  return new Intl.NumberFormat("en-MY", {
    style: "currency",
    currency: "MYR",
  }).format(cents / 100);
}

export default function ClaimLedgerBalance({
  paidCents,
  postedCents,
  language,
}: Props) {
  const t = claimLedgerTranslations[language];

  const balance =
    calculateClaimPostingBalance(
      paidCents,
      postedCents
    );

  const status =
    balance.status === "posted"
      ? t.postedStatus
      : t[balance.status];

  return (
    <section className="rounded-2xl border border-emerald-200 bg-white p-4">
      <div className="flex items-center justify-between gap-3">
        <h3 className="font-semibold text-slate-900">
          {t.title}
        </h3>
        <span className="text-xs text-emerald-700">
          {status}
        </span>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <div>
          <p className="text-xs text-slate-500">
            {t.paid}
          </p>
          <p className="font-semibold">
            {formatMoney(paidCents)}
          </p>
        </div>

        <div>
          <p className="text-xs text-slate-500">
            {t.posted}
          </p>
          <p className="font-semibold text-emerald-700">
            {formatMoney(postedCents)}
          </p>
        </div>

        <div className="col-span-2 rounded-xl bg-slate-50 p-3">
          <p className="text-xs text-slate-500">
            {t.unpostedAmount}
          </p>
          <p className="text-xl font-bold">
            {formatMoney(balance.unpostedCents)}
          </p>
        </div>
      </div>

      <p className="mt-3 text-xs text-slate-500">
        {t.privacy}
      </p>
    </section>
  );
}
