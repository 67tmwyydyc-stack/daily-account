
"use client";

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
  BookOpen,
  Receipt,
  ChartNoAxesCombined,
  History,
  PiggyBank,
  ArrowLeftRight,
  Clock,
} from "lucide-react";

import { useLanguage } from "@/lib/language";

import LanguageSwitcher from "@/components/language-switcher";

import LogoutButton from "@/components/logout-button";

import { dashboardTranslations } from "@/lib/dashboard-translations";

type DashboardProfile = {
  full_name: string;
  preferred_language: string;
  preferred_currency: string;
  created_at: string;
};

type DashboardClientProps = {
  profile: DashboardProfile | null;
  email: string | null;
  profileError: boolean;
};

const languageNames: Record<string, string> = {
  en: "English",
  zh: "简体中文",
  ms: "Bahasa Melayu",
};

export default function DashboardClient({
  profile,
  email,
  profileError,
}: DashboardClientProps) {
  const { language } = useLanguage();

  const t = dashboardTranslations[language];

  const accountInformation = [
    {
      icon: UserRound,
      label: t.fullName,
      value: profile?.full_name || t.notAvailable,
    },
    {
      icon: Mail,
      label: t.emailAddress,
      value: email || t.notAvailable,
    },
    {
      icon: Globe,
      label: t.preferredLanguage,
      value: profile
        ? languageNames[profile.preferred_language] ||
          profile.preferred_language
        : t.notAvailable,
    },
    {
      icon: Banknote,
      label: t.preferredCurrency,
      value:
        profile?.preferred_currency || t.notAvailable,
    },
  ];

  const workspaceFeatures = [
    {
      icon: BookOpen,
      title: t.accountBooks,
      description: t.accountBooksDescription,
      iconColor: "text-[#174D3B]",
      iconBackground: "bg-[#E8F2EA]",
    },
    {
      icon: ArrowLeftRight,
      title: t.dailyAccounting,
      description: t.dailyAccountingDescription,
      iconColor: "text-blue-700",
      iconBackground: "bg-blue-50",
    },
    {
      icon: Receipt,
      title: t.receipts,
      description: t.receiptsDescription,
      iconColor: "text-amber-700",
      iconBackground: "bg-amber-50",
    },
    {
      icon: ChartNoAxesCombined,
      title: t.financialReports,
      description: t.financialReportsDescription,
      iconColor: "text-purple-700",
      iconBackground: "bg-purple-50",
    },
    {
      icon: History,
      title: t.transactionHistory,
      description: t.transactionHistoryDescription,
      iconColor: "text-slate-700",
      iconBackground: "bg-slate-100",
    },
    {
      icon: PiggyBank,
      title: t.savingsGoals,
      description: t.savingsGoalsDescription,
      iconColor: "text-rose-700",
      iconBackground: "bg-rose-50",
    },
  ];

  return (
    <main className="min-h-screen bg-[#F7F8F3] text-[#173D30]">

      {/* =========================================
          HEADER
      ========================================= */}

      <header className="border-b border-[#DDE5DB] bg-white">

        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-5 sm:px-8">

          {/* Brand */}

          <Link
            href="/"
            className="flex items-center gap-3"
          >
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#174D3B] text-white">
              <Wallet size={25} />
            </div>

            <span className="text-xl font-bold">
              Daily Account
            </span>
          </Link>

          {/* Header Controls */}

          <div className="flex flex-wrap items-center gap-3">

            <LanguageSwitcher />

            <div className="flex items-center gap-2 rounded-full bg-green-50 px-4 py-2 text-sm font-medium text-green-700">

              <ShieldCheck
                size={18}
                className="shrink-0"
              />

              <span>{t.authenticated}</span>

            </div>

            {/* Secure Logout */}

            <LogoutButton />

          </div>

        </div>

      </header>

      {/* =========================================
          DASHBOARD CONTENT
      ========================================= */}

      <div className="mx-auto max-w-7xl px-5 py-8 sm:px-8 sm:py-10">

        {/* Page Heading */}

        <div className="mb-3 flex items-center gap-2 text-sm font-medium text-[#68786F]">

          <LayoutDashboard size={18} />

          <span>{t.dashboard}</span>

        </div>

        <h1 className="break-words text-3xl font-bold tracking-tight sm:text-4xl">

          {t.welcome},{" "}
          {profile?.full_name || t.user}

        </h1>

        <p className="mt-3 text-[#68786F]">

          {t.subtitle}

        </p>

        {/* =========================================
            AUTHENTICATION STATUS
        ========================================= */}

        <section
          role="status"
          className="mt-8 flex items-start gap-4 rounded-2xl border border-green-200 bg-green-50 p-5"
        >

          <CheckCircle2
            size={26}
            className="shrink-0 text-green-600"
          />

          <div>

            <h2 className="font-bold text-green-800">

              {t.secureLoginTitle}

            </h2>

            <p className="mt-1 text-sm leading-relaxed text-green-700">

              {t.secureLoginDescription}

            </p>

          </div>

        </section>

        {/* =========================================
            FINANCIAL WORKSPACE
        ========================================= */}

        <section className="mt-10">

          <div className="flex flex-wrap items-start justify-between gap-3">

            <div>

              <h2 className="text-2xl font-bold">

                {t.workspace}

              </h2>

              <p className="mt-2 text-sm leading-relaxed text-[#68786F]">

                {t.workspaceDescription}

              </p>

            </div>

            <div className="flex items-center gap-2 rounded-full border border-[#DDE5DB] bg-white px-3 py-2 text-xs font-medium text-[#68786F]">

              <Clock size={15} />

              {t.inDevelopment}

            </div>

          </div>

          {/* Feature Cards */}

          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">

            {workspaceFeatures.map((feature) => {

              const Icon = feature.icon;

              return (

                <article
                  key={feature.title}
                  className="flex h-full flex-col rounded-2xl border border-[#DDE5DB] bg-white p-6 shadow-sm"
                >

                  <div className="flex flex-wrap items-start justify-between gap-3">

                    <div
                      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${feature.iconBackground} ${feature.iconColor}`}
                    >

                      <Icon size={25} />

                    </div>

                    <span className="rounded-full bg-[#F1F4EF] px-3 py-1 text-xs font-medium text-[#68786F]">

                      {t.comingSoon}

                    </span>

                  </div>

                  <h3 className="mt-5 text-lg font-bold">

                    {feature.title}

                  </h3>

                  <p className="mt-2 flex-1 text-sm leading-relaxed text-[#68786F]">

                    {feature.description}

                  </p>

                </article>

              );

            })}

          </div>

        </section>

        {/* =========================================
            ACCOUNT INFORMATION
        ========================================= */}

        <section className="mt-10 rounded-2xl border border-[#DDE5DB] bg-white p-6 sm:p-8">

          <h2 className="text-xl font-bold">

            {t.accountInformation}

          </h2>

          <p className="mt-2 text-sm text-[#68786F]">

            {t.accountDescription}

          </p>

          {/* Profile Error */}

          {profileError && (

            <div
              role="alert"
              className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
            >

              {t.profileError}

            </div>

          )}

          {/* Account Information Cards */}

          <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">

            {accountInformation.map((item) => {

              const Icon = item.icon;

              return (

                <div
                  key={item.label}
                  className="min-w-0 rounded-xl border border-[#DDE5DB] p-5"
                >

                  <Icon
                    size={23}
                    className="text-[#51856A]"
                  />

                  <p className="mt-3 text-sm text-[#68786F]">

                    {item.label}

                  </p>

                  <p className="mt-1 break-words font-semibold">

                    {item.value}

                  </p>

                </div>

              );

            })}

          </div>

        </section>

        {/* =========================================
            FOOTER
        ========================================= */}

        <footer className="mt-10 border-t border-[#DDE5DB] py-6 text-center text-xs text-[#87948B]">

          {t.copyright}

        </footer>

      </div>

    </main>
  );
}
