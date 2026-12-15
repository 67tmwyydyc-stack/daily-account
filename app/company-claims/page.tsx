import { Suspense } from "react";
import { connection } from "next/server";
import { redirect, notFound } from "next/navigation";

import { createClient } from "@/lib/supabase/server";

import {
  STAFF_CLAIM_FEATURES,
} from "@/lib/staff-claims/config";

import ClaimPortalShell from "@/components/staff-claims/claim-portal-shell";

async function CompanyClaimsContent() {
  await connection();

  if (!STAFF_CLAIM_FEATURES.companyPortal) {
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
    <ClaimPortalShell
      key={user.id}
      mode="company"
      language="en"
    />
  );
}

export default function CompanyClaimsPage() {
  return (
    <Suspense fallback={<p role="status">Loading...</p>}>
      <CompanyClaimsContent />
    </Suspense>
  );
}
