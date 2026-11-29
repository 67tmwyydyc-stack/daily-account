
"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import {
  Wallet,
  Mail,
  KeyRound,
  ArrowLeft,
  ArrowRight,
  ShieldCheck,
  Info,
  AlertCircle,
} from "lucide-react";

import { useLanguage } from "@/lib/language";
import LanguageSwitcher from "@/components/language-switcher";
import { isValidEmail, normalizeEmail } from "@/lib/validation";

const translations = {
  en: {
    back: "Back to Sign In",
    title: "Forgot password?",
    subtitle:
      "Enter your registered email address to reset your password.",
    email: "Email address",
    placeholder: "Enter your email",
    send: "Send Reset Link",
    remember: "Remember your password?",
    login: "Sign In",
    privacy: "Your account security matters.",
    notice:
      "Email validation successful. Password reset is not connected yet.",
    development:
      "Currently in development. No email will be sent.",
    copyright: "All rights reserved.",
    requiredEmail: "Please enter your email address.",
    invalidEmail: "Please enter a valid email address.",
  },

  zh: {
    back: "返回登录",
    title: "忘记密码？",
    subtitle:
      "请输入注册时使用的电子邮箱，以重设您的密码。",
    email: "电子邮箱",
    placeholder: "请输入电子邮箱",
    send: "发送密码重设链接",
    remember: "想起您的密码了？",
    login: "立即登录",
    privacy: "我们重视您的账号安全。",
    notice:
      "邮箱格式验证成功，密码重设系统尚未连接。",
    development:
      "目前处于开发阶段，不会真正发送邮件。",
    copyright: "版权所有。",
    requiredEmail: "请输入您的电子邮箱。",
    invalidEmail: "请输入有效的电子邮箱地址。",
  },

  ms: {
    back: "Kembali ke Log Masuk",
    title: "Lupa kata laluan?",
    subtitle:
      "Masukkan alamat e-mel berdaftar anda untuk menetapkan semula kata laluan.",
    email: "Alamat e-mel",
    placeholder: "Masukkan e-mel anda",
    send: "Hantar Pautan Tetapan Semula",
    remember: "Ingat kata laluan anda?",
    login: "Log Masuk",
    privacy: "Keselamatan akaun anda penting.",
    notice:
      "Pengesahan format e-mel berjaya. Sistem tetapan semula kata laluan belum disambungkan.",
    development:
      "Dalam pembangunan. Tiada e-mel akan dihantar.",
    copyright: "Hak cipta terpelihara.",
    requiredEmail: "Sila masukkan alamat e-mel anda.",
    invalidEmail: "Sila masukkan alamat e-mel yang sah.",
  },
};

type EmailError = "requiredEmail" | "invalidEmail";

export default function ForgotPasswordPage() {
  const { language } = useLanguage();

  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<EmailError | null>(null);

  const t = translations[language];

  function handleReset(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setSubmitted(false);
    setError(null);

    const cleanEmail = normalizeEmail(email);

    if (!cleanEmail) {
      setError("requiredEmail");
      return;
    }

    if (!isValidEmail(cleanEmail)) {
      setError("invalidEmail");
      return;
    }

    setEmail(cleanEmail);
    setSubmitted(true);
  }

  return (
    <main className="flex min-h-screen flex-col bg-[#F7F8F3] text-[#173D30]">

      {/* Header */}
      <header className="border-b border-[#E4E9E1]">

        <nav className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-5 py-5 lg:px-10">

          <Link
            href="/"
            className="flex items-center gap-2 sm:gap-3"
          >

            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#174D3B] text-white">
              <Wallet size={25} />
            </div>

            <span className="text-lg font-bold sm:text-xl">
              Daily Account
            </span>

          </Link>

          <LanguageSwitcher />

        </nav>

      </header>

      {/* Main Content */}
      <section className="flex flex-1 items-center justify-center px-5 py-12">

        <div className="w-full max-w-md">

          <div className="rounded-[28px] border border-[#E1E7DF] bg-white p-6 shadow-[0_20px_70px_rgba(23,77,59,0.08)] sm:p-9">

            {/* Back Button */}
            <Link
              href="/login"
              className="inline-flex items-center gap-2 text-sm font-medium text-[#68786F] transition hover:text-[#174D3B]"
            >
              <ArrowLeft size={18} className="shrink-0" />
              {t.back}
            </Link>

            {/* Title */}
            <div className="mt-8 text-center">

              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-[#E5EFE7] text-[#174D3B]">
                <KeyRound size={38} />
              </div>

              <h1 className="mt-6 text-3xl font-bold tracking-tight">
                {t.title}
              </h1>

              <p className="mt-3 text-sm leading-relaxed text-[#68786F]">
                {t.subtitle}
              </p>

            </div>

            {/* Reset Form */}
            <form
              onSubmit={handleReset}
              noValidate
              className="mt-8 space-y-5"
            >

              <div>

                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-semibold"
                >
                  {t.email}
                </label>

                <div className="relative">

                  <Mail
                    size={20}
                    className={`absolute left-4 top-1/2 -translate-y-1/2 ${
                      error ? "text-red-500" : "text-[#819187]"
                    }`}
                  />

                  <input
                    id="email"
                    type="email"
                    autoComplete="email"
                    autoCapitalize="none"
                    spellCheck={false}
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setSubmitted(false);
                      setError(null);
                    }}
                    placeholder={t.placeholder}
                    required
                    maxLength={254}
                    aria-invalid={error !== null}
                    aria-describedby={
                      error ? "email-error" : undefined
                    }
                    className={`h-14 w-full rounded-xl border bg-white pl-12 pr-4 text-sm outline-none transition focus:ring-2 ${
                      error
                        ? "border-red-400 focus:border-red-500 focus:ring-red-500/15"
                        : "border-[#DDE5DB] focus:border-[#51856A] focus:ring-[#51856A]/15"
                    }`}
                  />

                </div>

                {/* Email Error */}
                {error && (
                  <div
                    id="email-error"
                    role="alert"
                    className="mt-2 flex items-start gap-2 text-xs text-red-600"
                  >
                    <AlertCircle
                      size={16}
                      className="shrink-0"
                    />

                    <span>{t[error]}</span>
                  </div>
                )}

              </div>

              {/* Submit Button */}
              <button
                type="submit"
                className="flex min-h-14 w-full items-center justify-center gap-3 rounded-xl bg-[#174D3B] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#21664E] active:scale-[0.99]"
              >
                {t.send}
                <ArrowRight size={20} className="shrink-0" />
              </button>

              {/* Development Message */}
              {submitted && (

                <div
                  role="status"
                  className="flex items-start gap-3 rounded-xl border border-[#DDE5DB] bg-[#E5EFE7] p-4 text-sm leading-relaxed text-[#174D3B]"
                >

                  <Info size={20} className="shrink-0" />

                  <p>{t.notice}</p>

                </div>

              )}

            </form>

            {/* Login Link */}
            <div className="mt-7 border-t border-[#DDE5DB] pt-6 text-center text-sm text-[#68786F]">

              {t.remember}{" "}

              <Link
                href="/login"
                className="font-bold text-[#174D3B] hover:underline"
              >
                {t.login}
              </Link>

            </div>

          </div>

          {/* Security Notice */}
          <div className="mt-6 flex items-center justify-center gap-2 text-xs text-[#68786F]">

            <ShieldCheck size={17} className="shrink-0" />
            {t.privacy}

          </div>

          <p className="mt-3 text-center text-xs text-[#68786F]">
            {t.development}
          </p>

        </div>

      </section>

      {/* Footer */}
      <footer className="px-5 py-6 text-center text-xs text-[#87948B]">
        © 2026 Daily Account. {t.copyright}
      </footer>

    </main>
  );
}
