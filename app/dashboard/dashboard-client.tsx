"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import ClaimDashboardEntries from "@/components/staff-claims/claim-dashboard-entries";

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
  ArrowRight,
} from "lucide-react";

import { useLanguage } from "@/lib/language";

import LanguageSwitcher from "@/components/language-switcher";

import LogoutButton from "@/components/logout-button";
import NotificationBell from "@/components/notifications/notification-bell";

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
  zh: "\u7b80\u4f53\u4e2d\u6587",
  ms: "Bahasa Melayu",
};

const featureTranslations = {
  en: {
    available: "Available",
    openBooks: "Open Account Books",
  },
  zh: {
    available: "\u53ef\u4f7f\u7528",
    openBooks: "\u8fdb\u5165\u8d26\u672c",
  },
  ms: {
    available: "Tersedia",
    openBooks: "Buka Buku Akaun",
  },
};

export default function DashboardClient({
  profile,
  email,
  profileError,
}: DashboardClientProps) {
  const { language } = useLanguage();
  const router = useRouter();
  const [retrying, startRetry] = useTransition();

  const t = dashboardTranslations[language];
  const ft = featureTranslations[language];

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
      id: "account-books",
      icon: BookOpen,
      title: t.accountBooks,
      description: t.accountBooksDescription,
      iconColor: "text-[#174D3B]",
      iconBackground: "bg-[#E8F2EA]",
      href: "/account-books",
    },
    {
      id: "daily-accounting",
      icon: ArrowLeftRight,
      title: t.dailyAccounting,
      description: t.dailyAccountingDescription,
      iconColor: "text-blue-700",
      iconBackground: "bg-blue-50",
      href: null,
    },
    {
      id: "receipts",
      icon: Receipt,
      title: t.receipts,
      description: t.receiptsDescription,
      iconColor: "text-amber-700",
      iconBackground: "bg-amber-50",
      href: null,
    },
    {
      id: "financial-reports",
      icon: ChartNoAxesCombined,
      title: t.financialReports,
      description: t.financialReportsDescription,
      iconColor: "text-purple-700",
      iconBackground: "bg-purple-50",
      href: null,
    },
    {
      id: "transaction-history",
      icon: History,
      title: t.transactionHistory,
      description: t.transactionHistoryDescription,
      iconColor: "text-slate-700",
      iconBackground: "bg-slate-100",
      href: "/account-books",
    },
    {
      id: "savings-goals",
      icon: PiggyBank,
      title: t.savingsGoals,
      description: t.savingsGoalsDescription,
      iconColor: "text-rose-700",
      iconBackground: "bg-rose-50",
      href: null,
    },
  ];

  return (
    <main className="min-h-screen bg-[#F7F8F3] text-[#173D30]">

      {/* HEADER */}

      <header className="border-b border-[#DDE5DB] bg-white">

        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-5 sm:px-8">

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

          <div className="flex flex-wrap items-center gap-3">

            <NotificationBell language={language} />

            <LanguageSwitcher />

            <div className="flex items-center gap-2 rounded-full bg-green-50 px-4 py-2 text-sm font-medium text-green-700">

              <ShieldCheck
                size={18}
                className="shrink-0"
              />

              <span>{t.authenticated}</span>

            </div>

            <LogoutButton />

          </div>

        </div>

      </header>

      {/* DASHBOARD CONTENT */}

      <div className="mx-auto max-w-7xl px-5 py-8 sm:px-8 sm:py-10">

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

        {/* AUTHENTICATION STATUS */}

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

        {/* FINANCIAL WORKSPACE */}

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

          {/* FEATURE CARDS */}

          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">

            {workspaceFeatures.map((feature) => {

              const Icon = feature.icon;
              const available = Boolean(feature.href);

              const cardContent = (
                <>
                  <div className="flex flex-wrap items-start justify-between gap-3">

                    <div
                      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${feature.iconBackground} ${feature.iconColor}`}
                    >
                      <Icon size={25} />
                    </div>

                    <span
                      className={`rounded-full px-3 py-1 text-xs font-medium ${
                        available
                          ? "bg-green-50 text-green-700"
                          : "bg-[#F1F4EF] text-[#68786F]"
                      }`}
                    >
                      {available
                        ? ft.available
                        : t.comingSoon}
                    </span>

                  </div>

                  <h3 className="mt-5 text-lg font-bold">

                    {feature.title}

                  </h3>

                  <p className="mt-2 flex-1 text-sm leading-relaxed text-[#68786F]">

                    {feature.description}

                  </p>

                  {available && (
                    <div className="mt-5 flex items-center justify-between gap-3 border-t border-[#DDE5DB] pt-4 text-sm font-semibold text-[#174D3B]">

                      <span>{ft.openBooks}</span>

                      <ArrowRight
                        size={18}
                        className="shrink-0 transition-transform group-hover:translate-x-1"
                      />

                    </div>
                  )}
                </>
              );

              const cardClass =
                "flex h-full flex-col rounded-2xl border border-[#DDE5DB] bg-white p-6 shadow-sm";

              if (feature.href) {
                return (
                  <Link
                    key={feature.id}
                    href={feature.href}
                    className={`${cardClass} group transition hover:-translate-y-0.5 hover:border-[#51856A] hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#174D3B]`}
                  >
                    {cardContent}
                  </Link>
                );
              }

              return (
                <article
                  key={feature.id}
                  className={cardClass}
                >
                  {cardContent}
                </article>
              );

            })}

          </div>

        </section>

                <ClaimDashboardEntries language={language} />

        {/* ACCOUNT INFORMATION */}

        <section className="mt-10 rounded-2xl border border-[#DDE5DB] bg-white p-6 sm:p-8">

          <h2 className="text-xl font-bold">

            {t.accountInformation}

          </h2>

          <p className="mt-2 text-sm text-[#68786F]">

            {t.accountDescription}

          </p>

          {profileError && (

            <div
              role="alert"
              className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
            >

              <p>{t.profileError}</p>
              <button type="button" disabled={retrying} aria-busy={retrying}
                onClick={() => startRetry(() => router.refresh())}
                className="mobile-touch-target mt-2 rounded-lg border border-current px-4 font-semibold disabled:opacity-60">
                {retrying ? t.retrying : t.retryProfile}
              </button>

            </div>

          )}

          <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">

            {accountInformation.map((item) => {

              const Icon = item.icon;

              return (

                <div
                  key={item.label}
                  className="min-w-0 rounded-xl border border-[#DDE5DB] p-5"
                >

                  <Icon
                    aria-hidden="true"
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

        {/* FOOTER */}

        <footer className="mt-10 border-t border-[#DDE5DB] py-6 text-center text-xs text-[#87948B]">

          {t.copyright}

        </footer>

      </div>

    </main>
  );
}
