import MobileAppShell from "@/components/mobile/mobile-app-shell";
import { notFound, redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";

import SecureBookAccess from "@/components/account-books/secure-book-access";

import ScheduledBillsPageClient from "@/components/scheduled-bills/scheduled-bills-page-client";

import { connection } from "next/server";

type Props = {
  params: Promise<{
    id: string;
  }>;
  searchParams: Promise<{
    type?: string | string[];
    bill?: string | string[];
  }>;
};

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function ScheduledBillsPage({
  params,
  searchParams,
}: Props) {
  await connection();

  const { id } = await params;
  const query = await searchParams;

  const initialType =
    query.type === "income" ? "income" : "expense";

  const initialBillId =
    typeof query.bill === "string" &&
    UUID_PATTERN.test(query.bill)
      ? query.bill
      : null;

  if (!UUID_PATTERN.test(id)) {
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
      .select("id,name,owner_id")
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
    <main className="min-h-screen bg-[#F5F7F5] px-4 py-6 sm:px-6">
      <MobileAppShell bookRole={role}>
<SecureBookAccess
        key={`${user.id}:${book.id}:${role}`}
        bookId={book.id}
        bookName={book.name}
        expectedRole={role}
      >
        <ScheduledBillsPageClient
          key={`${book.id}:${initialType}:${initialBillId ?? ""}`}
          bookId={book.id}
          bookName={book.name}
          initialType={initialType}
          initialBillId={initialBillId}
        />
      </SecureBookAccess>
</MobileAppShell>
    </main>
  );
}