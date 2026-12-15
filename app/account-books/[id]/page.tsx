import MobileAppShell from "@/components/mobile/mobile-app-shell";
import MonthlyBudgetTool from "@/components/monthly-budgets/monthly-budget-tool";
import FixedExpenseTool from "@/components/fixed-expenses/fixed-expense-tool";
import FinancialPlanningTools from "@/components/financial-calendar/financial-planning-tools";
import SecureBookAccess from "@/components/account-books/secure-book-access";
import BookMembers from "@/components/account-books/book-members";
import { Suspense } from "react";

import Link from "next/link";

import { connection } from "next/server";

import {
  redirect,
  notFound,
} from "next/navigation";

import {
  LoaderCircle,
  ArrowLeft,
  History,
} from "lucide-react";

import { createClient } from "@/lib/supabase/server";

import LanguageSwitcher from "@/components/language-switcher";

import BookLogo from "@/components/account-books/book-logo";
import BusinessLogoSettings from "@/components/account-books/business-logo-settings";
import { isBusinessBook } from "@/lib/account-books/business-config";
import BusinessBookBadge from "@/components/account-books/business-book-badge";

import DailyAccountingClient from "@/components/transactions/daily-accounting-client";
import BillDashboard from "@/components/scheduled-bills/bill-dashboard";

import {
  getMalaysiaDate,
  isValidTransactionDate,
} from "@/lib/transactions/config";

type PageProps = {
  params: Promise<{
    id: string;
  }>;

  searchParams: Promise<{
    date?: string | string[];
  }>;
};

async function AccountBookContent({
  params,
  searchParams,
}: PageProps) {
  await connection();

  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/login");
  }

  const { id } = await params;

  if (
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)
  ) {
    notFound();
  }

  const {
    data: book,
    error: bookError,
  } = await supabase
    .from("account_books")
    .select("*")
    .eq("id", id)

    .eq("is_archived", false)
    .maybeSingle();

  if (bookError) {
    throw new Error("ACCOUNT_BOOK_LOAD_FAILED");
  }

  if (!book) {
    notFound();
  }

  const { data: role, error: roleError } =
    await supabase.rpc("get_book_role", {
      p_book_id: id,
    });

  if (roleError) {
    throw new Error("BOOK_ROLE_LOAD_FAILED");
  }

  if (
    role !== "owner" &&
    role !== "manager" &&
    role !== "staff"
  ) {
    notFound();
  }


  const query = await searchParams;

  const requestedDate =
    typeof query.date === "string"
      ? query.date
      : null;

  const initialDate =
    requestedDate &&
    isValidTransactionDate(requestedDate)
      ? requestedDate
      : getMalaysiaDate();

  return (
    <main className="min-h-screen bg-[#F7F8F3] text-[#20382C]">

      <header className="border-b border-[#DDE5DB] bg-white">

        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-4 sm:px-6">

          <Link
            href="/account-books"
            className="flex items-center gap-2 text-sm font-semibold text-[#174D3B]"
          >
            <ArrowLeft size={18} />
            Account Books
          </Link>

          <LanguageSwitcher />

        </div>

      </header>

      <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8">

        <div className="flex flex-wrap items-center justify-between gap-4">

          <div className="flex min-w-0 items-center gap-4">

            <BookLogo
    bookId={book.id}
    bookType={book.book_type}
    icon={book.icon}
    color={book.color}
    size="lg"
/>

            <div className="min-w-0">

              <h1 className="break-words text-xl font-bold sm:text-2xl">
                {book.name}
              </h1>

              <p className="mt-1 text-sm text-[#68786F]">
                {book.currency}
              </p>
              <div className="mt-2 empty:hidden">
                <BusinessBookBadge bookType={book.book_type} />
              </div>

            </div>

          </div>

          {role !== "staff" && (
          <div className="flex flex-wrap gap-2">
<Link
            href={`/account-books/${book.id}/history`}
            className="flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[#DDE5DB] bg-white px-4 py-3 text-sm font-semibold text-[#174D3B] transition hover:bg-[#EDF2EB]"
          >
            <History size={19} />
            History
          </Link>
<Link
              href={`/account-books/${book.id}/reports`}
              className="flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#174D3B] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#23644F]"
            >
              Reports
            </Link>
</div>
          )}

        </div>

        <MobileAppShell bookRole={role}>
<SecureBookAccess
          key={`${user.id}:${book.id}:${role}`}
          bookId={book.id}
          bookName={book.name}
          expectedRole={role}
          showSettings={isBusinessBook(book.book_type)}
        >
          {role === "owner" && (
            <>
              {isBusinessBook(book.book_type) && (
                <BusinessLogoSettings book={book} />
              )}

              <BookMembers
                key={`${user.id}:${book.id}:members`}
                bookId={book.id}
              />
            </>
          )}

          {(role === "owner" || role === "manager") && (
            <>
              <FinancialPlanningTools bookId={book.id} />
              <MonthlyBudgetTool
                bookId={book.id}
                role={role}
              />
              <FixedExpenseTool
                bookId={book.id}
                role={role}
              />
            </>
          )}

          <DailyAccountingClient
            key={`${user.id}:${book.id}:${initialDate}:${role}`}
            role={role}
            bookId={book.id}
            initialDate={initialDate}
          />
          {role !== "staff" && (
            <div className="mt-8">
              <BillDashboard bookId={book.id} />
            </div>
          )}
        </SecureBookAccess>
</MobileAppShell>

      </div>

    </main>
  );
}

function AccountBookLoading() {
  return (
    <main
      role="status"
      className="flex min-h-screen items-center justify-center bg-[#F7F8F3]"
    >
      <LoaderCircle
        size={32}
        className="animate-spin text-[#174D3B]"
      />
    </main>
  );
}

export default function AccountBookPage({
  params,
  searchParams,
}: PageProps) {
  return (
    <Suspense fallback={<AccountBookLoading />}>
      <AccountBookContent
        params={params}
        searchParams={searchParams}
      />
    </Suspense>
  );
}
