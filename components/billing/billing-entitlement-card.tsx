import type {
  BillingSnapshot,
  BillingLimit,
} from "@/lib/billing/types";

import {
  entitlementTranslations,
} from "@/lib/billing/entitlement-translations";

import {
  getBillingOverages,
} from "@/lib/billing/downgrade-engine";

type Props = {
  snapshot: BillingSnapshot;
  language: keyof typeof entitlementTranslations;
};

export default function BillingEntitlementCard({
  snapshot,
  language,
}: Props) {
  const t = entitlementTranslations[language];
  const overages = getBillingOverages(snapshot);

  const formatLimit = (value: BillingLimit) =>
    value === null
      ? t.unlimited
      : value.toLocaleString();

  const rows = [
    {
      label: t.personal,
      used: snapshot.personalUsage,
      limit: snapshot.personalLimit,
    },
    {
      label: t.family,
      used: snapshot.familyUsage,
      limit: snapshot.familyLimit,
    },
    {
      label: t.commercial,
      used: snapshot.commercialUsage,
      limit: snapshot.commercialLimit,
    },
  ];

  return (
    <section className="space-y-5 rounded-2xl border p-5">
      <h2 className="text-xl font-bold">{t.title}</h2>

      <div className="rounded-xl bg-emerald-50 p-4 text-emerald-900">
        <p className="text-sm">{t.plan}</p>
        <strong className="text-2xl uppercase">
          {snapshot.plan}
        </strong>

        {snapshot.internal && (
          <p className="mt-2 text-sm">{t.internal}</p>
        )}
      </div>

      {rows.map(row => {
        const exceeded =
          row.limit !== null &&
          row.used > row.limit;

        const percent =
          row.limit === null
            ? 0
            : row.limit === 0
              ? row.used > 0 ? 100 : 0
              : Math.min(
                  100,
                  row.used / row.limit * 100
                );

        return (
          <div key={row.label} className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>{row.label}</span>
              <strong>
                {row.used} / {formatLimit(row.limit)}
              </strong>
            </div>

            {row.limit !== null && (
              <div
                className="h-2 overflow-hidden rounded-full bg-gray-200"
                role="progressbar"
                aria-label={row.label}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(percent)}
              >
                <div
                  className={
                    exceeded
                      ? "h-full bg-amber-600"
                      : "h-full bg-emerald-600"
                  }
                  style={{ width: `${percent}%` }}
                />
              </div>
            )}
          </div>
        );
      })}

      <div className="space-y-3 border-t pt-4 text-sm">
        <div className="flex justify-between">
          <span>{t.storage}</span>
          <strong>
            {(snapshot.storageLimit / 1024 ** 2)
              .toLocaleString()} MB
          </strong>
        </div>

        <div className="flex justify-between">
          <span>{t.companies}</span>
          <strong>
            {formatLimit(snapshot.claimCompanyLimit)}
          </strong>
        </div>

        <div className="flex justify-between">
          <span>{t.employees}</span>
          <strong>
            {formatLimit(snapshot.claimEmployeeLimit)}
          </strong>
        </div>
      </div>

      {overages.hasOverages && (
        <div className="rounded-xl bg-amber-50 p-3 text-sm text-amber-900">
          <strong>{t.overLimit}</strong>
          <p>{t.protected}</p>
        </div>
      )}

      {!snapshot.enforcementEnabled && (
        <p className="text-sm text-gray-500">
          {t.disabled}
        </p>
      )}
    </section>
  );
}
