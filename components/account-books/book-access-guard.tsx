"use client";

import Link from "next/link";

import {
  useEffect,
  useState,
  type ReactNode,
} from "react";

import { createClient } from "@/lib/supabase/client";
import { useLanguage } from "@/lib/language";

type Role = "owner" | "manager" | "staff";

type AccessState =
  | "checking"
  | "allowed"
  | "denied"
  | "changed"
  | "unavailable";

export default function BookAccessGuard({
  bookId,
  expectedRole,
  children,
}: {
  bookId: string;
  expectedRole: Role;
  children: ReactNode;
}) {
  const { language } = useLanguage();

  const [state, setState] =
    useState<AccessState>("checking");

  useEffect(() => {
    const supabase = createClient();

    let disposed = false;
    let blocked = false;
    let running = false;
    let generation = 0;

    async function checkAccess(
      hideContent = false
    ) {
      if (disposed || blocked) return;

      if (hideContent) {
        generation += 1;
      }

      if (running) return;

      running = true;
      const currentGeneration = generation;

      try {
        const { data, error } = await supabase
          .rpc("get_book_role", {
            p_book_id: bookId,
          })
          .abortSignal(AbortSignal.timeout(10000));

        if (disposed || blocked) return;

        if (currentGeneration !== generation) {
          return;
        }

        if (error) {
          setState("unavailable");
          return;
        }

        if (
          data !== "owner" &&
          data !== "manager" &&
          data !== "staff"
        ) {
          blocked = true;
          setState("denied");

          window.location.replace("/account-books");
          return;
        }

        if (data !== expectedRole) {
          blocked = true;
          setState("changed");

          window.location.reload();
          return;
        }

        setState("allowed");
      } catch {
        if (!disposed && !blocked) {
          setState("unavailable");
        }
      } finally {
        running = false;

        if (
          !disposed &&
          !blocked &&
          currentGeneration !== generation
        ) {
          void checkAccess();
        }
      }
    }

    function onFocus() {
      void checkAccess(true);
    }

    function onVisibility() {
      if (document.visibilityState === "visible") {
        void checkAccess(true);
      }
    }

    function onOffline() {
      generation += 1;
      setState("unavailable");
    }

    function onOnline() {
      void checkAccess(true);
    }

    const { data: authListener } =
      supabase.auth.onAuthStateChange((event) => {
        if (event === "SIGNED_OUT") {
          blocked = true;
          setState("denied");

          window.location.replace("/login");
        }
      });

    void checkAccess(true);

    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        void checkAccess();
      }
    }, 30000);

    window.addEventListener("focus", onFocus);
    window.addEventListener("offline", onOffline);
    window.addEventListener("online", onOnline);

    document.addEventListener(
      "visibilitychange",
      onVisibility
    );

    return () => {
      disposed = true;
      window.clearInterval(timer);

      window.removeEventListener("focus", onFocus);
      window.removeEventListener("offline", onOffline);
      window.removeEventListener("online", onOnline);

      document.removeEventListener(
        "visibilitychange",
        onVisibility
      );

      authListener.subscription.unsubscribe();
    };
  }, [bookId, expectedRole]);

  const messages = {
    zh: {
      checking: "正在确认账本权限...",
      denied: "您已没有此账本的访问权限。",
      changed: "您的成员身份已更改，正在刷新...",
      unavailable: "暂时无法确认权限，请检查网络。",
      back: "返回账本列表",
      retry: "重新检查",
    },
    en: {
      checking: "Verifying account book access...",
      denied: "You no longer have access to this book.",
      changed: "Your role has changed. Refreshing...",
      unavailable: "Unable to verify access. Check your connection.",
      back: "Back to Account Books",
      retry: "Retry",
    },
    ms: {
      checking: "Menyemak akses buku akaun...",
      denied: "Anda tidak lagi mempunyai akses.",
      changed: "Peranan anda telah berubah.",
      unavailable: "Akses tidak dapat disahkan. Semak sambungan.",
      back: "Kembali ke Buku Akaun",
      retry: "Cuba Lagi",
    },
  };

  const t = messages[language];

  if (state === "allowed") {
    return <>{children}</>;
  }

  return (
    <section
      role="status"
      className="rounded-2xl border border-[#DDE5DB] bg-white p-6 text-center"
    >
      <p className="text-sm font-semibold">
        {t[state]}
      </p>

      {state === "unavailable" && (
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="mt-4 rounded-xl bg-[#174D3B] px-4 py-3 text-sm text-white"
        >
          {t.retry}
        </button>
      )}

      <Link prefetch={false}
        href="/account-books"
        className="mt-4 block text-sm font-semibold text-[#174D3B]"
      >
        {t.back}
      </Link>
    </section>
  );
}