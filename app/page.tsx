
"use client";

import Link from "next/link";
import {
  Wallet,
  ArrowRight,
  ArrowDownLeft,
  ArrowUpRight,
  ReceiptText,
  Users,
  ShieldCheck,
  CalendarDays,
  Banknote,
  ShoppingBag,
  ChartNoAxesCombined,
  CheckCircle2,
  Smartphone,
} from "lucide-react";

import { useLanguage } from "@/lib/language";
import { homeTranslations } from "@/lib/home-translations";
import LanguageSwitcher from "@/components/language-switcher";

export default function Home() {
  const { language } = useLanguage();
  const t = homeTranslations[language];

  const features = [
    {
      icon: Wallet,
      title: t.dailyAccounting,
      description: t.dailyAccountingDescription,
    },
    {
      icon: ReceiptText,
      title: t.receiptManagement,
      description: t.receiptManagementDescription,
    },
    {
      icon: Users,
      title: t.sharedBooks,
      description: t.sharedBooksDescription,
    },
    {
      icon: ChartNoAxesCombined,
      title: t.financialReports,
      description: t.financialReportsDescription,
    },
    {
      icon: ShieldCheck,
      title: t.privacyFirst,
      description: t.privacyFirstDescription,
    },
    {
      icon: Smartphone,
      title: t.mobileFriendly,
      description: t.mobileFriendlyDescription,
    },
  ];

  const transactions = [
    {
      name: t.dailySales,
      category: t.salesIncome,
      amount: "+ RM 2,500.00",
      income: true,
      icon: Banknote,
    },
    {
      name: t.supplierPayment,
      category: t.stockPurchase,
      amount: "- RM 450.00",
      income: false,
      icon: ShoppingBag,
    },
    {
      name: t.staffSalary,
      category: t.staffExpenses,
      amount: "- RM 200.00",
      income: false,
      icon: Users,
    },
  ];

  return (
    <main className="min-h-screen bg-[#F7F8F3] text-[#173D30]">

      {/* Navigation */}
      <header className="sticky top-0 z-50 border-b border-[#E4E9E1] bg-[#F7F8F3]/95 backdrop-blur">
        <nav className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-5 py-4 lg:px-10 lg:py-5">

          <Link href="/" className="flex items-center gap-2 sm:gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#174D3B] text-white sm:h-11 sm:w-11">
              <Wallet size={25} />
            </div>
            <span className="text-base font-bold tracking-tight sm:text-xl">
              Daily Account
            </span>
          </Link>

          <div className="hidden items-center gap-8 text-sm font-medium lg:flex">
            <a href="#features" className="transition hover:text-green-700">
              {t.features}
            </a>
            <a href="#about" className="transition hover:text-green-700">
              {t.about}
            </a>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <LanguageSwitcher />

            <Link
              href="/login"
              className="rounded-xl border border-[#C9D6CC] px-3 py-2.5 text-xs font-semibold transition hover:bg-[#E5EFE7] sm:px-5 sm:py-3 sm:text-sm"
            >
              {t.login}
            </Link>

            <Link
              href="/register"
              className="rounded-xl bg-[#174D3B] px-3 py-2.5 text-xs font-semibold text-white transition hover:bg-[#21664E] sm:px-5 sm:py-3 sm:text-sm"
            >
              {t.getStarted}
            </Link>
          </div>

        </nav>
      </header>

      {/* Hero Section */}
      <section className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-16 lg:grid-cols-2 lg:px-10 lg:py-28">

        <div className="min-w-0">

          <div className="mb-6 inline-flex items-center gap-2 rounded-full bg-[#E5EFE7] px-4 py-2 text-xs font-semibold tracking-wide text-[#386C50]">
            <span className="h-2 w-2 shrink-0 rounded-full bg-green-600" />
            {t.heroBadge}
          </div>

          <h1 className="text-4xl font-bold leading-[1.12] tracking-tight sm:text-6xl lg:text-7xl">
            {t.heroTitle1}
            <br />
            {t.heroTitle2}
            <br />
            <span className="text-[#51856A]">
              {t.heroTitle3}
            </span>
          </h1>

          <p className="mt-6 max-w-xl text-lg leading-relaxed text-[#68786F]">
            {t.heroDescription}
          </p>

          <div className="mt-8 flex flex-wrap gap-4">

            <Link
              href="/register"
              className="inline-flex items-center justify-center gap-3 rounded-xl bg-[#174D3B] px-7 py-4 font-semibold text-white transition hover:bg-[#21664E]"
            >
              {t.getStartedFree}
              <ArrowRight size={20} />
            </Link>

            <Link
              href="/login"
              className="inline-flex items-center justify-center rounded-xl border border-[#C9D6CC] px-7 py-4 font-semibold transition hover:bg-[#E5EFE7]"
            >
              {t.signIn}
            </Link>

          </div>

          <div className="mt-5">
            <a
              href="#features"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#51856A] transition hover:text-[#174D3B]"
            >
              {t.exploreFeatures}
              <ArrowRight size={16} />
            </a>
          </div>

          <div className="mt-7 flex flex-wrap gap-x-5 gap-y-3 text-sm text-[#68786F]">

            <span className="flex items-center gap-2">
              <CheckCircle2 size={17} className="shrink-0 text-green-700" />
              {t.freePersonal}
            </span>

            <span className="flex items-center gap-2">
              <CheckCircle2 size={17} className="shrink-0 text-green-700" />
              {t.noCreditCard}
            </span>

          </div>

        </div>

        {/* Dashboard Preview */}
        <div className="min-w-0 rounded-[28px] border border-[#E1E7DF] bg-white p-5 shadow-[0_20px_70px_rgba(23,77,59,0.10)] sm:p-8">

          <div className="mb-6 flex items-center justify-between gap-3">

            <div>
              <p className="text-xs font-semibold tracking-widest text-[#819187]">
                {t.dashboardPreview}
              </p>
              <h2 className="mt-2 text-2xl font-bold">
                {t.todayOverview}
              </h2>
            </div>

            <div className="shrink-0 rounded-xl bg-[#EDF3EE] p-3">
              <CalendarDays size={23} />
            </div>

          </div>

          {/* Net Cash Flow */}
          <div className="rounded-2xl bg-[#174D3B] p-6 text-white">
            <p className="text-sm text-[#C5DED0]">
              {t.netCashFlow}
            </p>

            <h3 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
              RM 1,850.00
            </h3>

            <p className="mt-3 text-xs text-[#C5DED0]">
              {t.incomeMinusExpenses}
            </p>
          </div>

          {/* Income and Expenses */}
          <div className="mt-4 grid grid-cols-2 gap-3">

            <div className="rounded-2xl bg-[#EDF7EF] p-4">
              <ArrowDownLeft size={23} className="text-[#21834B]" />

              <p className="mt-3 text-xs text-[#63806B]">
                {t.totalIncome}
              </p>

              <h3 className="mt-1 text-lg font-bold text-[#21834B] sm:text-xl">
                RM 2,500
              </h3>
            </div>

            <div className="rounded-2xl bg-[#FFF0ED] p-4">
              <ArrowUpRight size={23} className="text-[#C65348]" />

              <p className="mt-3 text-xs text-[#A66D66]">
                {t.totalExpenses}
              </p>

              <h3 className="mt-1 text-lg font-bold text-[#C65348] sm:text-xl">
                RM 650
              </h3>
            </div>

          </div>

          {/* Recent Transactions */}
          <div className="mt-7">

            <h3 className="mb-4 font-semibold">
              {t.recentTransactions}
            </h3>

            <div className="space-y-4">

              {transactions.map((transaction) => {
                const Icon = transaction.icon;

                return (
                  <div
                    key={transaction.name}
                    className="flex items-center gap-3"
                  >
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F0F4EF] text-[#51856A]">
                      <Icon size={20} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold">
                        {transaction.name}
                      </p>
                      <p className="text-xs text-[#87948B]">
                        {transaction.category}
                      </p>
                    </div>

                    <span
                      className={`whitespace-nowrap text-xs font-semibold sm:text-sm ${
                        transaction.income
                          ? "text-[#21834B]"
                          : "text-[#C65348]"
                      }`}
                    >
                      {transaction.amount}
                    </span>
                  </div>
                );
              })}

            </div>
          </div>

          <p className="mt-6 text-center text-xs text-[#87948B]">
            {t.sampleData}
          </p>

        </div>

      </section>

      {/* Features Section */}
      <section
        id="features"
        className="scroll-mt-40 border-y border-[#E4E9E1] bg-white py-20"
      >

        <div className="mx-auto max-w-7xl px-5 lg:px-10">

          <div className="mx-auto max-w-2xl text-center">

            <p className="text-sm font-semibold tracking-widest text-[#51856A]">
              {t.featuresLabel}
            </p>

            <h2 className="mt-4 text-4xl font-bold tracking-tight">
              {t.featuresTitle1}
              <br />
              {t.featuresTitle2}
            </h2>

            <p className="mt-5 leading-relaxed text-[#68786F]">
              {t.featuresDescription}
            </p>

          </div>

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">

            {features.map((feature) => {
              const Icon = feature.icon;

              return (
                <div
                  key={feature.title}
                  className="rounded-2xl border border-[#E4E9E1] bg-[#F7F8F3] p-7 transition hover:-translate-y-1 hover:shadow-md"
                >
                  <div className="mb-5 inline-flex rounded-xl bg-[#E5EFE7] p-3 text-[#174D3B]">
                    <Icon size={25} />
                  </div>

                  <h3 className="text-lg font-bold">
                    {feature.title}
                  </h3>

                  <p className="mt-3 text-sm leading-relaxed text-[#68786F]">
                    {feature.description}
                  </p>
                </div>
              );
            })}

          </div>

          <p className="mt-8 text-center text-xs text-[#68786F]">
            {t.plannedFeatures}
          </p>

        </div>

      </section>

      {/* About Section */}
      <section
        id="about"
        className="mx-auto max-w-4xl scroll-mt-40 px-5 py-20 text-center"
      >

        <p className="text-sm font-semibold tracking-widest text-[#51856A]">
          {t.aboutLabel}
        </p>

        <h2 className="mt-4 text-4xl font-bold">
          {t.aboutTitle}
        </h2>

        <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-[#68786F]">
          {t.aboutDescription}
        </p>

      </section>

      {/* Call to Action */}
      <section
        id="get-started"
        className="mx-auto max-w-7xl scroll-mt-40 px-5 pb-20 lg:px-10"
      >

        <div className="rounded-[28px] bg-[#174D3B] px-6 py-16 text-center text-white">

          <h2 className="text-3xl font-bold sm:text-4xl">
            {t.ctaTitle}
          </h2>

          <p className="mx-auto mt-4 max-w-xl text-[#C5DED0]">
            {t.ctaDescription}
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">

            <Link
              href="/register"
              className="inline-flex items-center justify-center gap-3 rounded-xl bg-white px-7 py-4 font-semibold text-[#174D3B] transition hover:bg-[#E5EFE7]"
            >
              {t.createFreeAccount}
              <ArrowRight size={20} />
            </Link>

            <Link
              href="/login"
              className="inline-flex items-center justify-center rounded-xl border border-white/40 px-7 py-4 font-semibold text-white transition hover:bg-white/10"
            >
              {t.signIn}
            </Link>

          </div>

          <div className="mt-6 inline-flex items-center gap-2 text-xs text-[#C5DED0]">
            <CalendarDays size={16} />
            {t.inDevelopment}
          </div>

        </div>

      </section>

      {/* Footer */}
      <footer className="border-t border-[#E4E9E1]">

        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-5 px-5 py-8 sm:flex-row lg:px-10">

          <Link href="/" className="flex items-center gap-3">

            <div className="rounded-lg bg-[#174D3B] p-2 text-white">
              <Wallet size={20} />
            </div>

            <span className="font-bold">
              Daily Account
            </span>

          </Link>

          <div className="flex items-center gap-5 text-sm font-medium text-[#68786F]">

            <Link
              href="/login"
              className="transition hover:text-[#174D3B]"
            >
              {t.login}
            </Link>

            <Link
              href="/register"
              className="transition hover:text-[#174D3B]"
            >
              {t.register}
            </Link>

          </div>

          <p className="text-center text-xs text-[#68786F]">
            © 2026 Daily Account. {t.copyright}
          </p>

        </div>

      </footer>

    </main>
  );
}
