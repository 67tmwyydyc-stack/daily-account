"use client";

import { useRef, useState, type FormEvent } from "react";
import Link from "next/link";

import {
  Wallet,
  Mail,
  KeyRound,
  ArrowLeft,
  ArrowRight,
  ShieldCheck,
  AlertCircle,
  CheckCircle2,
  LoaderCircle,
} from "lucide-react";

import { useLanguage } from "@/lib/language";
import LanguageSwitcher from "@/components/language-switcher";
import {
  isValidEmail,
  normalizeEmail,
} from "@/lib/validation";

const translations = {
  en: {
    back: "Back to Sign In",
    title: "Forgot password?",
    subtitle:
      "Enter your registered email address to reset your password.",
    email: "Email address",
    placeholder: "Enter your email",
    send: "Send Reset Link",
    sending: "Sending reset link...",
    remember: "Remember your password?",
    login: "Sign In",
    privacy: "Your account security matters.",
    successTitle: "Check your email",
    notice:
      "If an account exists with this email address, you will receive a password reset link.",
    checkSpam:
      "Please check your inbox and spam folder.",
    sameBrowser:
      "Open the reset link using the same browser where you requested it.",
    expiry:
      "Please open the reset link within 10 minutes.",
    sendAgain: "Send another reset link",
    copyright: "All rights reserved.",
    requiredEmail:
      "Please enter your email address.",
    invalidEmail:
      "Please enter a valid email address.",
    rateLimit:
      "Too many requests. Please wait before trying again.",
    resetFailed:
      "Unable to process your request. Please try again later.",
    invalidLink:
      "Your reset link is invalid or has expired. Please request a new link.",
  },

  zh: {
    back: "返回登录",
    title: "忘记密码？",
    subtitle:
      "请输入注册时使用的电子邮箱，以重设您的密码。",
    email: "电子邮箱",
    placeholder: "请输入电子邮箱",
    send: "发送密码重设链接",
    sending: "正在发送重设链接...",
    remember: "想起您的密码了？",
    login: "立即登录",
    privacy: "我们重视您的账号安全。",
    successTitle: "请检查您的电子邮箱",
    notice:
      "如果此邮箱已注册账号，您将收到密码重设链接。",
    checkSpam:
      "请检查您的收件箱及垃圾邮件文件夹。",
    sameBrowser:
      "请使用申请密码重设时的同一个浏览器打开邮件链接。",
    expiry:
      "请在10分钟内打开密码重设链接。",
    sendAgain: "重新发送重设链接",
    copyright: "版权所有。",
    requiredEmail: "请输入您的电子邮箱。",
    invalidEmail: "请输入有效的电子邮箱地址。",
    rateLimit: "请求次数过多，请稍后再试。",
    resetFailed:
      "暂时无法处理您的请求，请稍后再试。",
    invalidLink:
      "密码重设链接无效或已过期，请重新申请。",
  },

  ms: {
    back: "Kembali ke Log Masuk",
    title: "Lupa kata laluan?",
    subtitle:
      "Masukkan alamat e-mel berdaftar anda untuk menetapkan semula kata laluan.",
    email: "Alamat e-mel",
    placeholder: "Masukkan e-mel anda",
    send: "Hantar Pautan Tetapan Semula",
    sending: "Sedang menghantar pautan...",
    remember: "Ingat kata laluan anda?",
    login: "Log Masuk",
    privacy: "Keselamatan akaun anda penting.",
    successTitle: "Semak e-mel anda",
    notice:
      "Jika akaun dengan alamat e-mel ini wujud, anda akan menerima pautan tetapan semula kata laluan.",
    checkSpam:
      "Sila semak peti masuk dan folder spam anda.",
    sameBrowser:
      "Buka pautan menggunakan pelayar yang sama semasa anda membuat permintaan.",
    expiry:
      "Sila buka pautan tetapan semula dalam masa 10 minit.",
    sendAgain: "Hantar semula pautan",
    copyright: "Hak cipta terpelihara.",
    requiredEmail:
      "Sila masukkan alamat e-mel anda.",
    invalidEmail:
      "Sila masukkan alamat e-mel yang sah.",
    rateLimit:
      "Terlalu banyak permintaan. Sila cuba lagi kemudian.",
    resetFailed:
      "Permintaan tidak dapat diproses. Sila cuba lagi kemudian.",
    invalidLink:
      "Pautan tetapan semula tidak sah atau telah tamat tempoh. Sila minta pautan baharu.",
  },
} as const;

type EmailError =
  | "requiredEmail"
  | "invalidEmail";

type RequestError =
  | "rateLimit"
  | "resetFailed";

export default function ForgotPasswordPage() {
  const { language } = useLanguage();

  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const [error, setError] =
    useState<EmailError | null>(null);

  const [requestError, setRequestError] =
    useState<RequestError | null>(null);

  const [dismissedLinkError, setDismissedLinkError] =
    useState(false);

  const submitting = useRef(false);

  const t = translations[language];

  async function handleReset(
    e: FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();

    if (submitting.current || submitted) {
      return;
    }

    setError(null);
    setRequestError(null);
    setDismissedLinkError(true);

    const cleanEmail = normalizeEmail(email);

    if (!cleanEmail) {
      setError("requiredEmail");
      return;
    }

    if (!isValidEmail(cleanEmail)) {
      setError("invalidEmail");
      return;
    }

    submitting.current = true;
    setLoading(true);
    setEmail(cleanEmail);

    try {
      const response = await fetch(
        "/api/auth/password-recovery",
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
          },

          credentials: "same-origin",
          cache: "no-store",

          body: JSON.stringify({
            email: cleanEmail,
          }),
        }
      );

      const result = await response
        .json()
        .catch(() => null);

      if (
        response.status === 429 ||
        result?.code === "rateLimit"
      ) {
        setRequestError("rateLimit");
        return;
      }

      if (result?.code === "invalidEmail") {
        setError("invalidEmail");
        return;
      }

      if (
        !response.ok ||
        result?.success !== true
      ) {
        setRequestError("resetFailed");
        return;
      }

      setSubmitted(true);

    } catch {
      setRequestError("resetFailed");

    } finally {
      submitting.current = false;
      setLoading(false);
    }
  }

  function handleSendAgain() {
    if (submitting.current) {
      return;
    }

    setSubmitted(false);
    setRequestError(null);
    setError(null);
    setDismissedLinkError(true);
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

              <ArrowLeft
                size={18}
                className="shrink-0"
              />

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
              aria-busy={loading}
              className="mt-8 space-y-5"
            >

              <RecoveryLinkError
                message={t.invalidLink}
                dismissed={dismissedLinkError}
              />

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
                      error
                        ? "text-red-500"
                        : "text-[#819187]"
                    }`}
                  />

                  <input
                    id="email"
                    type="email"
                    autoComplete="email"
                    autoCapitalize="none"
                    spellCheck={false}
                    value={email}
                    disabled={loading || submitted}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setSubmitted(false);
                      setError(null);
                      setRequestError(null);
                    }}
                    placeholder={t.placeholder}
                    required
                    maxLength={254}
                    aria-invalid={error !== null}
                    aria-describedby={
                      error ? "email-error" : undefined
                    }
                    className={`h-14 w-full rounded-xl border bg-white pl-12 pr-4 text-sm outline-none transition focus:ring-2 disabled:cursor-not-allowed disabled:bg-[#F7F8F3] disabled:opacity-75 ${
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

              {/* Request Error */}

              {requestError && (

                <div
                  role="alert"
                  className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm leading-relaxed text-red-700"
                >

                  <AlertCircle
                    size={20}
                    className="shrink-0"
                  />

                  <p>{t[requestError]}</p>

                </div>

              )}

              {/* Submit Button */}

              {!submitted && (

                <button
                  type="submit"
                  disabled={loading}
                  className="flex min-h-14 w-full items-center justify-center gap-3 rounded-xl bg-[#174D3B] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#21664E] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
                >

                  {loading ? (

                    <>

                      <LoaderCircle
                        size={20}
                        className="shrink-0 animate-spin"
                      />

                      {t.sending}

                    </>

                  ) : (

                    <>

                      {t.send}

                      <ArrowRight
                        size={20}
                        className="shrink-0"
                      />

                    </>

                  )}

                </button>

              )}

              {/* Success Message */}

              {submitted && (

                <div className="space-y-4">

                  <div
                    role="status"
                    className="flex items-start gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm leading-relaxed text-green-800"
                  >

                    <CheckCircle2
                      size={22}
                      className="shrink-0"
                    />

                    <div>

                      <p className="font-bold">

                        {t.successTitle}

                      </p>

                      <p className="mt-2">

                        {t.notice}

                      </p>

                      <p className="mt-2">

                        {t.checkSpam}

                      </p>

                      <p className="mt-2">

                        {t.sameBrowser}

                      </p>

                      <p className="mt-2 font-medium">

                        {t.expiry}

                      </p>

                    </div>

                  </div>

                  <button
                    type="button"
                    onClick={handleSendAgain}
                    className="w-full rounded-xl border border-[#DDE5DB] px-4 py-3 text-sm font-semibold text-[#174D3B] transition hover:bg-[#E5EFE7]"
                  >

                    {t.sendAgain}

                  </button>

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

            <ShieldCheck
              size={17}
              className="shrink-0"
            />

            {t.privacy}

          </div>

        </div>

      </section>

      {/* Footer */}

      <footer className="px-5 py-6 text-center text-xs text-[#87948B]">

        © 2026 Daily Account. {t.copyright}

      </footer>

    </main>
  );
}

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";

function RecoveryLinkErrorContent({
  message,
  dismissed,
}: {
  message: string;
  dismissed: boolean;
}) {
  const searchParams = useSearchParams();

  if (
    dismissed ||
    searchParams.get("error") !==
      "reset_link_invalid"
  ) {
    return null;
  }

  return (
    <div
      role="alert"
      className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm leading-relaxed text-red-700"
    >

      <AlertCircle
        size={20}
        className="shrink-0"
      />

      <p>{message}</p>

    </div>
  );
}

function RecoveryLinkError({
  message,
  dismissed,
}: {
  message: string;
  dismissed: boolean;
}) {
  return (
    <Suspense fallback={null}>

      <RecoveryLinkErrorContent
        message={message}
        dismissed={dismissed}
      />

    </Suspense>
  );
}