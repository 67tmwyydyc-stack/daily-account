import MobileAppShell from "@/components/mobile/mobile-app-shell";
import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { LoaderCircle } from "lucide-react";

import { createClient } from "@/lib/supabase/server";

import AccountBooksClient from "@/components/account-books/account-books-client";

async function AccountBooksContent() {
  await connection();

  const supabase = await createClient();

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    redirect("/login");
  }

  return (
    <MobileAppShell>
<AccountBooksClient
      key={user.id}
      userId={user.id}
    />
</MobileAppShell>
  );
}

function AccountBooksLoading() {
  return (
    <main
      role="status"
      aria-label="Loading"
      className="flex min-h-screen items-center justify-center bg-[#F7F8F3]"
    >
      <LoaderCircle
        size={32}
        className="animate-spin text-[#174D3B]"
      />
    </main>
  );
}

export default function AccountBooksPage() {
  return (
    <Suspense fallback={<AccountBooksLoading />}>
      <AccountBooksContent />
    </Suspense>
  );
}