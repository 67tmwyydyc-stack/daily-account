import type {
  BillingSnapshot,
} from "@/lib/billing/types";

import BillingPlanCards from "./billing-plan-cards";
import BillingAddonCards from "./billing-addon-cards";
import BillingEntitlementCard from "./billing-entitlement-card";

type Props = {
  snapshot: BillingSnapshot;
  language: "zh" | "en" | "ms";
};

export default function BillingCenter({
  snapshot,
  language,
}: Props) {
  return (
    <main className="mx-auto max-w-6xl space-y-8 p-4">
      <BillingEntitlementCard
        snapshot={snapshot}
        language={language}
      />

      <BillingPlanCards language={language} />

      <BillingAddonCards language={language} />
    </main>
  );
}
