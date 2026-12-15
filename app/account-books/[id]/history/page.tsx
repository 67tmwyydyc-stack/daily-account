import MobileAppShell from "@/components/mobile/mobile-app-shell";
import SecureBookAccess from "@/components/account-books/secure-book-access";
import { Suspense } from "react";

import { connection } from "next/server";

import {
  redirect,
  notFound,
} from "next/navigation";

import { LoaderCircle } from "lucide-react";

import { createClient } from "@/lib/supabase/server";

import LanguageSwitcher from "@/components/language-switcher";

import HistoryClient from "@/components/history/history-client";

type PageProps = {
  params: Promise<{
    id: string;
  }>;
};

async function HistoryContent({
  params,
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
    .select("id,name,owner_id")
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

  if (role !== "owner" && role !== "manager") {
    notFound();
  }


  return (
    <main className="min-h-screen bg-[#F7F8F3] text-[#20382C]">

      <header className="border-b border-[#DDE5DB] bg-white">

        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-4 sm:px-6">

          <span className="text-lg font-bold text-[#174D3B]">
            Daily Account
          </span>

          <LanguageSwitcher />

        </div>

      </header>

      <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8">

        <MobileAppShell bookRole={role}>
<SecureBookAccess
          key={`${user.id}:${book.id}:${role}`}
          bookId={book.id}
          bookName={book.name}
          expectedRole={role}
        >
          <HistoryClient
            key={`${user.id}:${book.id}`}
            bookId={book.id}
            bookName={book.name}
          />
        </SecureBookAccess>
</MobileAppShell>

      </div>

    </main>
  );
}

function HistoryLoading() {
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

export default function HistoryPage({
  params,
}: PageProps) {
  return (
    <Suspense fallback={<HistoryLoading />}>
      <HistoryContent params={params} />
    </Suspense>
  );
}