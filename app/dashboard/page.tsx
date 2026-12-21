import MobileAppShell from "@/components/mobile/mobile-app-shell";

import { redirect } from "next/navigation";

import { connection } from "next/server";

import DashboardLoading from "./dashboard-loading";
import { Suspense } from "react";

import { createClient } from "@/lib/supabase/server";

import DashboardClient from "./dashboard-client";

async function DashboardContent() {
  // Wait for an incoming request before
  // running authentication and profile queries.
  await connection();

  const supabase = await createClient();

  // Verify the authenticated user with Supabase.
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  // Block unauthenticated access.
  if (authError || !user) {
    redirect("/login");
  }

  // Read only the authenticated user's profile.
  const { data: profile, error: profileError } =
    await supabase
      .from("profiles")
      .select(
        "full_name, preferred_language, preferred_currency, created_at"
      )
      .eq("id", user.id)
      .single();

  // Pass only the required account information
  // to the dashboard interface.
  return (
    <MobileAppShell>
<DashboardClient
      profile={profileError ? null : profile}
      email={user.email ?? null}
      profileError={Boolean(profileError) || !profile}
    />
</MobileAppShell>
  );
}

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-[#F7F8F3] text-[#174D3B]">
          <div
            role="status"
            className="flex flex-col items-center gap-4"
          >
            <div
              aria-hidden="true"
              className="h-9 w-9 motion-safe:animate-spin rounded-full border-4 border-[#DDE5DB] border-t-[#174D3B]"
            />

            <p className="text-sm font-medium">
              <DashboardLoading />
            </p>
          </div>
        </main>
      }
    >
      <DashboardContent />
    </Suspense>
  );
}
