import {
  BILLING_ADDONS,
  type BillingAddonCode,
} from "@/lib/billing/addons";

import {
  addonTranslations,
} from "@/lib/billing/addon-translations";

import {
  formatBillingMoney,
} from "@/lib/billing/price-engine";

type Props = {
  language: keyof typeof addonTranslations;
};

export default function BillingAddonCards({
  language,
}: Props) {
  const t = addonTranslations[language];

  const codes = Object.keys(
    BILLING_ADDONS
  ) as BillingAddonCode[];

  return (
    <section className="space-y-4">
      <h2 className="text-xl font-bold">{t.title}</h2>

      <div className="grid gap-3 sm:grid-cols-2">
        {codes.map(code => (
          <article
            key={code}
            className="space-y-3 rounded-2xl border p-4"
          >
            <h3 className="font-semibold">{t[code]}</h3>

            <p className="text-xl font-bold text-emerald-700">
              {formatBillingMoney(
                BILLING_ADDONS[code].monthlyCents
              )}
            </p>

            <p className="text-sm text-gray-500">
              {t.monthly}
            </p>

            <button
              type="button"
              disabled
              className="w-full rounded-xl bg-gray-100 p-3 text-sm text-gray-500"
            >
              {t.unavailable}
            </button>
          </article>
        ))}
      </div>
    </section>
  );
}
