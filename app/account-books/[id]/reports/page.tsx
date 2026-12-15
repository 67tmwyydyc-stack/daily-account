import MobileAppShell from "@/components/mobile/mobile-app-shell";
import SecureBookAccess from "@/components/account-books/secure-book-access";
import { Suspense } from "react";
import { connection } from "next/server";
import { redirect, notFound } from "next/navigation";
import { LoaderCircle } from "lucide-react";

import { createClient } from "@/lib/supabase/server";
import ReportsClient from "@/components/reports/reports-client";

type Props = {
  params: Promise<{ id: string }>;
};

async function ReportsContent({ params }: Props) {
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

  const { data: book, error } = await supabase
    .from("account_books")
    .select("id,name,currency")
    .eq("id", id)

    .eq("is_archived", false)
    .maybeSingle();

  if (error) {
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

  if (role !== "owner" && role !== "manager") {
    notFound();
  }


  return (
    <MobileAppShell bookRole={role}>
<SecureBookAccess
          key={`${user.id}:${book.id}:${role}`}
          bookId={book.id}
          bookName={book.name}
          expectedRole={role}
        >
      <ReportsClient
        key={`${user.id}:${book.id}`}
        bookId={book.id}
        bookName={book.name}
        currency={book.currency || "MYR"}
      />
    </SecureBookAccess>
</MobileAppShell>
  );
}

export default function ReportsPage(props: Props) {
  return (
    <Suspense
      fallback={
        <main
          role="status"
          className="flex min-h-screen items-center justify-center bg-[#F7F8F3]"
        >
          <LoaderCircle
            size={32}
            className="animate-spin text-[#174D3B]"
          />
        </main>
      }
    >
      <ReportsContent {...props} />
    </Suspense>
  );
}