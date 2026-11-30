
import { redirect } from "next/navigation";

import Link from "next/link";

import {
  Wallet,
  ShieldCheck,
  UserRound,
  Mail,
  Globe,
  Banknote,
  LayoutDashboard,
  CheckCircle2,
} from "lucide-react";

import { createClient } from "@/lib/supabase/server";

import { Suspense } from "react";

async function DashboardContent() {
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

  // Read the authenticated user's profile.
  const { data: profile, error: profileError } =
    await supabase
      .from("profiles")
      .select(
        "full_name, preferred_language, preferred_currency, created_at"
      )
      .eq("id", user.id)
      .single();

  const languageNames: Record<string, string> = {
    en: "English",
    zh: "简体中文",
    ms: "Bahasa Melayu",
  };

  return (
    <main className="min-h-screen bg-[#F7F8F3] text-[#173D30]">

      {/* Header */}
      <header className="border-b border-[#DDE5DB] bg-white">

        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-5 sm:px-8">

          <Link
            href="/"
            className="flex items-center gap-3"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#174D3B] text-white">
              <Wallet size={25} />
            </div>

            <span className="text-xl font-bold">
              Daily Account
            </span>
          </Link>

          <div className="flex items-center gap-2 rounded-full bg-green-50 px-4 py-2 text-sm font-medium text-green-700">
            <ShieldCheck size={18} />
            Authenticated
          </div>

        </div>

      </header>

      {/* Dashboard */}
      <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8">

        <div className="mb-3 flex items-center gap-2 text-sm font-medium text-[#68786F]">
          <LayoutDashboard size={18} />
          Dashboard
        </div>

        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          Welcome, {profile?.full_name || "User"}
        </h1>

        <p className="mt-3 text-[#68786F]">
          Your Daily Account dashboard.
        </p>

        {/* Authentication Status */}
        <div className="mt-8 flex items-start gap-4 rounded-2xl border border-green-200 bg-green-50 p-5">

          <CheckCircle2
            size={26}
            className="shrink-0 text-green-600"
          />

          <div>
            <h2 className="font-bold text-green-800">
              Secure login successful
            </h2>

            <p className="mt-1 text-sm text-green-700">
              You are signed in. This page is only
              available to authenticated users.
            </p>
          </div>

        </div>

        {/* Profile Information */}
        <section className="mt-8 rounded-2xl border border-[#DDE5DB] bg-white p-6 sm:p-8">

          <h2 className="text-xl font-bold">
            Account Information
          </h2>

          <p className="mt-2 text-sm text-[#68786F]">
            Your registered account details.
          </p>

          {profileError && (
            <div
              role="alert"
              className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
            >
              Unable to load your profile information.
            </div>
          )}

          <div className="mt-7 grid gap-4 sm:grid-cols-2">

            {/* Full Name */}
            <div className="rounded-xl border border-[#DDE5DB] p-5">

              <UserRound
                size={23}
                className="text-[#51856A]"
              />

              <p className="mt-3 text-sm text-[#68786F]">
                Full Name
              </p>

              <p className="mt-1 break-words font-semibold">
                {profile?.full_name || "Not available"}
              </p>

            </div>

            {/* Email */}
            <div className="rounded-xl border border-[#DDE5DB] p-5">

              <Mail
                size={23}
                className="text-[#51856A]"
              />

              <p className="mt-3 text-sm text-[#68786F]">
                Email Address
              </p>

              <p className="mt-1 break-all font-semibold">
                {user.email || "Not available"}
              </p>

            </div>

            {/* Language */}
            <div className="rounded-xl border border-[#DDE5DB] p-5">

              <Globe
                size={23}
                className="text-[#51856A]"
              />

              <p className="mt-3 text-sm text-[#68786F]">
                Preferred Language
              </p>

              <p className="mt-1 font-semibold">
                {profile
                  ? languageNames[
                      profile.preferred_language
                    ] || profile.preferred_language
                  : "Not available"}
              </p>

            </div>

            {/* Currency */}
            <div className="rounded-xl border border-[#DDE5DB] p-5">

              <Banknote
                size={23}
                className="text-[#51856A]"
              />

              <p className="mt-3 text-sm text-[#68786F]">
                Preferred Currency
              </p>

              <p className="mt-1 font-semibold">
                {profile?.preferred_currency ||
                  "Not available"}
              </p>

            </div>

          </div>

        </section>

        {/* Development Notice */}
        <section className="mt-8 rounded-2xl border border-[#DDE5DB] bg-white p-6 sm:p-8">

          <h2 className="text-xl font-bold">
            Your Financial Workspace
          </h2>

          <p className="mt-3 text-sm leading-relaxed text-[#68786F]">
            Daily accounting, account books, income,
            expenses, receipts and financial reports
            are currently under development.
          </p>

        </section>

        <footer className="mt-10 text-center text-xs text-[#87948B]">
          © 2026 Daily Account. All rights reserved.
        </footer>

      </div>

    </main>
  );
}

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-[#F7F8F3] text-[#174D3B]">
          <p className="text-sm font-medium">
            Loading your dashboard...
          </p>
        </main>
      }
    >
      <DashboardContent />
    </Suspense>
  );
}
