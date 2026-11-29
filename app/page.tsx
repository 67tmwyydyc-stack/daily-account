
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

const features = [
  {
    icon: Wallet,
    title: "Daily Accounting",
    description:
      "Record your daily income and expenses in one simple place.",
  },
  {
    icon: ReceiptText,
    title: "Receipt Management",
    description:
      "Keep your receipts and payment screenshots organized.",
  },
  {
    icon: Users,
    title: "Shared Account Books",
    description:
      "Manage your finances together with family or team members.",
  },
  {
    icon: ChartNoAxesCombined,
    title: "Financial Reports",
    description:
      "Understand your cash flow with clear financial summaries.",
  },
  {
    icon: ShieldCheck,
    title: "Privacy First",
    description:
      "Designed with account permissions and data protection in mind.",
  },
  {
    icon: Smartphone,
    title: "Mobile Friendly",
    description:
      "Manage your daily accounts from your phone or computer.",
  },
];

const transactions = [
  {
    name: "Daily Sales",
    category: "Sales income",
    amount: "+ RM 2,500.00",
    income: true,
    icon: Banknote,
  },
  {
    name: "Supplier Payment",
    category: "Stock purchase",
    amount: "- RM 450.00",
    income: false,
    icon: ShoppingBag,
  },
  {
    name: "Staff Salary",
    category: "Staff expenses",
    amount: "- RM 200.00",
    income: false,
    icon: Users,
  },
];

export default function Home() {
  return (
    <main className="min-h-screen bg-[#F7F8F3] text-[#173D30]">

      {/* Navigation */}
      <header className="sticky top-0 z-50 border-b border-[#E4E9E1] bg-[#F7F8F3]/95 backdrop-blur">

        <nav className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-5 py-4 lg:px-10 lg:py-5">

          <Link
            href="/"
            className="flex items-center gap-2 sm:gap-3"
          >

            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#174D3B] text-white sm:h-11 sm:w-11">
              <Wallet size={25} />
            </div>

            <span className="text-base font-bold tracking-tight sm:text-xl">
              Daily Account
            </span>

          </Link>

          {/* Desktop Navigation */}
          <div className="hidden items-center gap-8 text-sm font-medium md:flex">

            <a
              href="#features"
              className="transition hover:text-green-700"
            >
              Features
            </a>

            <a
              href="#about"
              className="transition hover:text-green-700"
            >
              About
            </a>

          </div>

          {/* Account Buttons */}
          <div className="flex items-center gap-2 sm:gap-3">

            <Link
              href="/login"
              className="rounded-xl border border-[#C9D6CC] px-3 py-2.5 text-xs font-semibold transition hover:bg-[#E5EFE7] sm:px-5 sm:py-3 sm:text-sm"
            >
              Login
            </Link>

            <Link
              href="/register"
              className="rounded-xl bg-[#174D3B] px-3 py-2.5 text-xs font-semibold text-white transition hover:bg-[#21664E] sm:px-5 sm:py-3 sm:text-sm"
            >
              Get Started
            </Link>

          </div>

        </nav>

      </header>

      {/* Hero Section */}
      <section className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-16 lg:grid-cols-2 lg:px-10 lg:py-28">

        {/* Hero Text */}
        <div>

          <div className="mb-6 inline-flex items-center gap-2 rounded-full bg-[#E5EFE7] px-4 py-2 text-xs font-semibold tracking-wide text-[#386C50]">

            <span className="h-2 w-2 rounded-full bg-green-600" />

            SMARTER DAILY ACCOUNTING

          </div>

          <h1 className="text-5xl font-bold leading-[1.12] tracking-tight sm:text-6xl lg:text-7xl">

            Your money.

            <br />

            Your business.

            <br />

            <span className="text-[#51856A]">
              Under control.
            </span>

          </h1>

          <p className="mt-6 max-w-xl text-lg leading-relaxed text-[#68786F]">

            Track your income, manage expenses, organize receipts
            and simplify your daily accounting — all in one place.

          </p>

          {/* Hero Buttons */}
          <div className="mt-8 flex flex-wrap gap-4">

            <Link
              href="/register"
              className="inline-flex items-center justify-center gap-3 rounded-xl bg-[#174D3B] px-7 py-4 font-semibold text-white transition hover:bg-[#21664E]"
            >
              Get Started — Free
              <ArrowRight size={20} />
            </Link>

            <Link
              href="/login"
              className="inline-flex items-center justify-center rounded-xl border border-[#C9D6CC] px-7 py-4 font-semibold transition hover:bg-[#E5EFE7]"
            >
              Sign In
            </Link>

          </div>

          <div className="mt-5">

            <a
              href="#features"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#51856A] transition hover:text-[#174D3B]"
            >
              Explore Features
              <ArrowRight size={16} />
            </a>

          </div>

          <div className="mt-7 flex flex-wrap gap-x-5 gap-y-3 text-sm text-[#68786F]">

            <span className="flex items-center gap-2">
              <CheckCircle2 size={17} className="text-green-700" />
              Free personal accounting
            </span>

            <span className="flex items-center gap-2">
              <CheckCircle2 size={17} className="text-green-700" />
              No credit card required
            </span>

          </div>

        </div>

        {/* Dashboard Preview */}
        <div className="rounded-[28px] border border-[#E1E7DF] bg-white p-5 shadow-[0_20px_70px_rgba(23,77,59,0.10)] sm:p-8">

          <div className="mb-6 flex items-center justify-between">

            <div>

              <p className="text-xs font-semibold tracking-widest text-[#819187]">
                DASHBOARD PREVIEW
              </p>

              <h2 className="mt-2 text-2xl font-bold">
                Today&apos;s Overview
              </h2>

            </div>

            <div className="rounded-xl bg-[#EDF3EE] p-3">
              <CalendarDays size={23} />
            </div>

          </div>

          {/* Net Cash Flow */}
          <div className="rounded-2xl bg-[#174D3B] p-6 text-white">

            <p className="text-sm text-[#C5DED0]">
              Net Cash Flow
            </p>

            <h3 className="mt-2 text-4xl font-bold tracking-tight">
              RM 1,850.00
            </h3>

            <p className="mt-3 text-xs text-[#C5DED0]">
              Income minus expenses
            </p>

          </div>

          {/* Income and Expenses */}
          <div className="mt-4 grid grid-cols-2 gap-3">

            <div className="rounded-2xl bg-[#EDF7EF] p-4">

              <ArrowDownLeft
                size={23}
                className="text-[#21834B]"
              />

              <p className="mt-3 text-xs text-[#63806B]">
                Total Income
              </p>

              <h3 className="mt-1 text-lg font-bold text-[#21834B] sm:text-xl">
                RM 2,500
              </h3>

            </div>

            <div className="rounded-2xl bg-[#FFF0ED] p-4">

              <ArrowUpRight
                size={23}
                className="text-[#C65348]"
              />

              <p className="mt-3 text-xs text-[#A66D66]">
                Total Expenses
              </p>

              <h3 className="mt-1 text-lg font-bold text-[#C65348] sm:text-xl">
                RM 650
              </h3>

            </div>

          </div>

          {/* Recent Transactions */}
          <div className="mt-7">

            <h3 className="mb-4 font-semibold">
              Recent Transactions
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
            Illustrative preview · Sample data
          </p>

        </div>

      </section>

      {/* Features Section */}
      <section
        id="features"
        className="scroll-mt-32 border-y border-[#E4E9E1] bg-white py-20"
      >

        <div className="mx-auto max-w-7xl px-5 lg:px-10">

          <div className="mx-auto max-w-2xl text-center">

            <p className="text-sm font-semibold tracking-widest text-[#51856A]">
              FEATURES
            </p>

            <h2 className="mt-4 text-4xl font-bold tracking-tight">

              Everything you need.

              <br />

              Nothing complicated.

            </h2>

            <p className="mt-5 leading-relaxed text-[#68786F]">

              Designed for individuals, families and small
              businesses who want a simpler way to manage money.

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
            Planned features. Daily Account is currently in development.
          </p>

        </div>

      </section>

      {/* About Section */}
      <section
        id="about"
        className="mx-auto max-w-4xl scroll-mt-32 px-5 py-20 text-center"
      >

        <p className="text-sm font-semibold tracking-widest text-[#51856A]">
          ABOUT DAILY ACCOUNT
        </p>

        <h2 className="mt-4 text-4xl font-bold">
          Accounting made simple.
        </h2>

        <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-[#68786F]">

          You should not need to be an accountant to understand
          your own finances. Daily Account is being built to make
          everyday money management easier, clearer and more accessible.

        </p>

      </section>

      {/* Call to Action */}
      <section
        id="get-started"
        className="mx-auto max-w-7xl scroll-mt-32 px-5 pb-20 lg:px-10"
      >

        <div className="rounded-[28px] bg-[#174D3B] px-6 py-16 text-center text-white">

          <h2 className="text-3xl font-bold sm:text-4xl">
            Take control of your daily finances.
          </h2>

          <p className="mx-auto mt-4 max-w-xl text-[#C5DED0]">
            A simpler way to manage your money is coming soon.
          </p>

          {/* Bottom Account Buttons */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">

            <Link
              href="/register"
              className="inline-flex items-center justify-center gap-3 rounded-xl bg-white px-7 py-4 font-semibold text-[#174D3B] transition hover:bg-[#E5EFE7]"
            >
              Create Free Account
              <ArrowRight size={20} />
            </Link>

            <Link
              href="/login"
              className="inline-flex items-center justify-center rounded-xl border border-white/40 px-7 py-4 font-semibold text-white transition hover:bg-white/10"
            >
              Sign In
            </Link>

          </div>

          <div className="mt-6 inline-flex items-center gap-2 text-xs text-[#C5DED0]">

            <CalendarDays size={16} />

            Currently in Development

          </div>

        </div>

      </section>

      {/* Footer */}
      <footer className="border-t border-[#E4E9E1]">

        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-5 px-5 py-8 sm:flex-row lg:px-10">

          <Link
            href="/"
            className="flex items-center gap-3"
          >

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
              Login
            </Link>

            <Link
              href="/register"
              className="transition hover:text-[#174D3B]"
            >
              Register
            </Link>

          </div>

          <p className="text-center text-xs text-[#68786F]">
            © 2026 Daily Account. All rights reserved.
          </p>

        </div>

      </footer>

    </main>
  );
}
