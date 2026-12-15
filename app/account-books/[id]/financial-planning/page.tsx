import MobileAppShell from "@/components/mobile/mobile-app-shell";
import { notFound, redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";

import SecureBookAccess from "@/components/account-books/secure-book-access";

import FinancialPlanningPageClient from "@/components/financial-calendar/financial-planning-page-client";

import {
  FINANCIAL_PLANNING_FEATURES,
} from "@/lib/cash-flow-forecast/config";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ id: string }>;
};

export default async function FinancialPlanningPage({
  params,
}: Props) {
  if (
    !FINANCIAL_PLANNING_FEATURES.calendar &&
    !FINANCIAL_PLANNING_FEATURES.cashFlowForecast
  ) {
    notFound();
  }

  const { id } = await params;

  if (
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)
  ) {
    notFound();
  }

  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/login");
  }

  const { data: book, error: bookError } =
    await supabase
      .from("account_books")
      .select("id,name")
      .eq("id", id)
      .eq("is_archived", false)
      .maybeSingle();

  if (bookError || !book) {
    notFound();
  }

  const { data: role, error: roleError } =
    await supabase.rpc("get_book_role", {
      p_book_id: id,
    });

  if (
    roleError ||
    (role !== "owner" && role !== "manager")
  ) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-[#F7F8F3] px-4 py-6 sm:px-6">
      <MobileAppShell bookRole={role}>
<SecureBookAccess
        key={`${user.id}:${book.id}:${role}`}
        bookId={book.id}
        bookName={book.name}
        expectedRole={role}
      >
        <FinancialPlanningPageClient
          key={`${user.id}:${book.id}`}
          userId={user.id}
          bookId={book.id}
          bookName={book.name}
        />
      </SecureBookAccess>
</MobileAppShell>
    </main>
  );
}
