import MobileAppShell from "@/components/mobile/mobile-app-shell";
import ClaimWorkspace from "@/components/staff-claims/claim-workspace";
import PlanningSessionGuard from "@/components/financial-calendar/planning-session-guard";
import { Suspense } from "react";
import { connection } from "next/server";
import { redirect, notFound } from "next/navigation";

import { createClient } from "@/lib/supabase/server";

import {
  STAFF_CLAIM_FEATURES,
} from "@/lib/staff-claims/config";

import ClaimPortalShell from "@/components/staff-claims/claim-portal-shell";

async function MyClaimsContent() {
  await connection();

  if (!STAFF_CLAIM_FEATURES.employeePortal) {
    notFound();
  }

  const supabase = await createClient();

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    redirect("/login");
  }

  return (
    <MobileAppShell>
      <PlanningSessionGuard key={user.id} userId={user.id}>
      <ClaimPortalShell mode="employee">
        <ClaimWorkspace mode="employee" userId={user.id} />
      </ClaimPortalShell>
    </PlanningSessionGuard>
    </MobileAppShell>
  );
}

export default function MyClaimsPage() {
  return (
    <Suspense fallback={<p role="status">Loading...</p>}>
      <MyClaimsContent />
    </Suspense>
  );
}
