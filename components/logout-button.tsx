
"use client";

import { useRef, useState } from "react";

import {
  LogOut,
  LoaderCircle,
  AlertCircle,
} from "lucide-react";

import { useLanguage } from "@/lib/language";
import { createClient } from "@/lib/supabase/client";

const translations = {
  en: {
    logout: "Sign Out",
    confirm: "Are you sure you want to sign out?",
    signingOut: "Signing out...",
    error: "Unable to sign out. Please try again.",
  },

  zh: {
    logout: "退出登录",
    confirm: "确定要退出当前账号吗？",
    signingOut: "正在退出...",
    error: "暂时无法退出登录，请重试。",
  },

  ms: {
    logout: "Log Keluar",
    confirm: "Adakah anda pasti mahu log keluar?",
    signingOut: "Sedang log keluar...",
    error: "Tidak dapat log keluar. Sila cuba lagi.",
  },
};

export default function LogoutButton() {
  const { language } = useLanguage();

  const t = translations[language];

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);

  const submitting = useRef(false);

  async function handleLogout() {
    if (submitting.current) {
      return;
    }

    const confirmed = window.confirm(t.confirm);

    if (!confirmed) {
      return;
    }

    submitting.current = true;

    setLoading(true);
    setError(false);

    try {
      const supabase = createClient();

      // Sign out from the current session only.
      const { error: logoutError } =
        await supabase.auth.signOut({
          scope: "local",
        });

      if (logoutError) {
        setError(true);
        return;
      }

      // Start a fresh request after signing out.
      window.location.replace("/login");

    } catch {
      setError(true);
    } finally {
      submitting.current = false;
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col items-end gap-2">

      <button
        type="button"
        onClick={handleLogout}
        disabled={loading}
        aria-busy={loading}
        className="flex items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-700 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-60"
      >

        {loading ? (
          <>
            <LoaderCircle
              size={18}
              className="shrink-0 animate-spin"
            />

            <span>{t.signingOut}</span>
          </>
        ) : (
          <>
            <LogOut
              size={18}
              className="shrink-0"
            />

            <span>{t.logout}</span>
          </>
        )}

      </button>

      {error && (
        <div
          role="alert"
          className="flex max-w-xs items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700"
        >
          <AlertCircle
            size={16}
            className="shrink-0"
          />

          <span>{t.error}</span>
        </div>
      )}

    </div>
  );
}
