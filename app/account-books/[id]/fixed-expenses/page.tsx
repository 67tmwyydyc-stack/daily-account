import MobileAppShell from "@/components/mobile/mobile-app-shell";
import { notFound, redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";

import SecureBookAccess from "@/components/account-books/secure-book-access";

import FixedExpensePageClient from "@/components/fixed-expenses/fixed-expense-page-client";

import {
  FIXED_EXPENSE_FEATURES,
} from "@/lib/fixed-expenses/config";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ id: string }>;
};

export default async function FixedExpensePage({
  params,
}: Props) {
  if (
    !FIXED_EXPENSE_FEATURES.enabled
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
        <FixedExpensePageClient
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
