"use client";

import { useState } from "react";

import {
  BILLING_PLANS,
  type BillingCycle,
  type BillingPlanCode,
} from "@/lib/billing/config";

import {
  getBillingPrice,
  formatBillingMoney,
} from "@/lib/billing/price-engine";

import {
  billingTranslations,
} from "@/lib/billing/translations";

type Props = {
  language: keyof typeof billingTranslations;
};

const plans: BillingPlanCode[] = [
  "free",
  "plus",
  "business",
];

export default function BillingPlanCards({
  language,
}: Props) {
  const [cycle, setCycle] =
    useState<BillingCycle>("monthly");

  const t = billingTranslations[language];

  return (
    <section className="space-y-5">
      <h1 className="text-2xl font-bold">
        {t.title}
      </h1>

      <div className="flex gap-2">
        {(["monthly", "annual"] as const).map(
          item => (
            <button
              key={item}
              type="button"
              aria-pressed={cycle === item}
              onClick={() => setCycle(item)}
              className={
                cycle === item
                  ? "rounded-xl bg-emerald-700 px-4 py-2 text-white"
                  : "rounded-xl border px-4 py-2"
              }
            >
              {t[item]}
            </button>
          )
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {plans.map(code => {
          const plan = BILLING_PLANS[code];
          const price = getBillingPrice(
            code,
            cycle
          );

          const items = [
            [t.personal, plan.personalBooks],
            [t.family, plan.familyBooks],
            [t.commercial, plan.commercialBooks],
            [t.members, plan.membersPerBook],
            [
              t.storage,
              code === "free"
                ? "100 MB"
                : code === "plus"
                  ? "1 GB"
                  : "5 GB",
            ],
            [t.companies, plan.claimCompanies],
            [t.employees, plan.claimEmployees],
          ];

          return (
            <article
              key={code}
              className="space-y-4 rounded-2xl border p-5"
            >
              <h2 className="font-bold uppercase">
                {code}
              </h2>

              <div className="text-3xl font-bold text-emerald-700">
                {code === "free"
                  ? t.free
                  : formatBillingMoney(
                      price.priceCents
                    )}
              </div>

              {code !== "free" && (
                <p className="text-sm text-gray-500">
                  {t[cycle]}
                </p>
              )}

              {cycle === "annual" &&
                price.savingsPercentage > 0 && (
                  <p className="text-sm text-emerald-700">
                    {t.save} {price.savingsPercentage}%
                  </p>
                )}

              <div className="space-y-3 border-t pt-4">
                {items.map(([label, value]) => (
                  <div
                    key={label}
                    className="flex justify-between gap-2 text-sm"
                  >
                    <span>{label}</span>
                    <strong>{value}</strong>
                  </div>
                ))}
              </div>

              <p className="text-xs text-gray-500">
                {t.freeClaims}
              </p>

              <button
                type="button"
                disabled
                className="w-full rounded-xl bg-gray-100 p-3 text-sm text-gray-500"
              >
                {t.unavailable}
              </button>
            </article>
          );
        })}
      </div>
    </section>
  );
}
