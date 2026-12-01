"use client";

import {
  useRef,
  useState,
  type FormEvent,
} from "react";

import Link from "next/link";

import {
  Wallet,
  KeyRound,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowLeft,
  ShieldCheck,
  AlertCircle,
  CheckCircle2,
  ArrowRight,
  LoaderCircle,
} from "lucide-react";

import { useLanguage } from "@/lib/language";
import LanguageSwitcher from "@/components/language-switcher";

const translations = {
  en: {
    back: "Back to Sign In",
    title: "Reset your password",
    subtitle: "Create a new password for your account.",
    password: "New password",
    passwordPlaceholder: "Enter your new password",
    confirmPassword: "Confirm new password",
    confirmPlaceholder: "Enter your new password again",
    showPassword: "Show password",
    hidePassword: "Hide password",
    requirements: "Password requirements",
    minLength: "At least 8 characters",
    uppercase: "One uppercase letter",
    lowercase: "One lowercase letter",
    number: "One number",
    strength: "Password strength",
    weak: "Weak",
    medium: "Medium",
    strong: "Strong",
    reset: "Reset Password",
    resetting: "Resetting password...",
    requiredPassword: "Please enter your new password.",
    weakPassword: "Your password does not meet the requirements.",
    passwordTooLong: "Your password exceeds the maximum length of 72 bytes.",
    requiredConfirm: "Please confirm your new password.",
    mismatch: "Passwords do not match.",
    privacy: "Your account security matters.",
    requestAgain: "Request a new reset link",
    invalidAuthorization:
      "Your reset authorization is invalid, expired or already used. Please request a new link.",
    resetFailed:
      "Unable to confirm your password reset. Please try signing in or request a new reset link.",
    successTitle: "Password successfully reset",
    successDescription:
      "Your password has been updated. Please sign in using your new password.",
    sessionWarning:
      "Your password was updated, but we could not confirm that all previous sessions were revoked.",
    signIn: "Sign In",
    copyright: "All rights reserved.",
  },

  zh: {
    back: "返回登录",
    title: "重设您的密码",
    subtitle: "请为您的账号设置一个新密码。",
    password: "新密码",
    passwordPlaceholder: "请输入新密码",
    confirmPassword: "确认新密码",
    confirmPlaceholder: "请再次输入新密码",
    showPassword: "显示密码",
    hidePassword: "隐藏密码",
    requirements: "密码要求",
    minLength: "至少 8 个字符",
    uppercase: "至少一个大写英文字母",
    lowercase: "至少一个小写英文字母",
    number: "至少一个数字",
    strength: "密码强度",
    weak: "弱",
    medium: "中等",
    strong: "强",
    reset: "重设密码",
    resetting: "正在重设密码...",
    requiredPassword: "请输入您的新密码。",
    weakPassword: "您的密码尚未满足安全要求。",
    passwordTooLong: "您的密码超过了 72 字节的长度限制。",
    requiredConfirm: "请确认您的新密码。",
    mismatch: "两次输入的密码不一致。",
    privacy: "我们重视您的账号安全。",
    requestAgain: "重新申请密码重设链接",
    invalidAuthorization:
      "您的密码重设授权无效、已过期或已被使用，请重新申请链接。",
    resetFailed:
      "暂时无法确认密码是否重设成功，请尝试登录或重新申请密码重设链接。",
    successTitle: "密码重设成功",
    successDescription:
      "您的密码已成功更新，请使用新密码重新登录。",
    sessionWarning:
      "您的密码已更新，但暂时无法确认所有旧登录会话均已撤销。",
    signIn: "立即登录",
    copyright: "版权所有。",
  },

  ms: {
    back: "Kembali ke Log Masuk",
    title: "Tetapkan semula kata laluan",
    subtitle: "Cipta kata laluan baharu untuk akaun anda.",
    password: "Kata laluan baharu",
    passwordPlaceholder: "Masukkan kata laluan baharu",
    confirmPassword: "Sahkan kata laluan baharu",
    confirmPlaceholder: "Masukkan semula kata laluan baharu",
    showPassword: "Tunjukkan kata laluan",
    hidePassword: "Sembunyikan kata laluan",
    requirements: "Keperluan kata laluan",
    minLength: "Sekurang-kurangnya 8 aksara",
    uppercase: "Satu huruf besar",
    lowercase: "Satu huruf kecil",
    number: "Satu nombor",
    strength: "Kekuatan kata laluan",
    weak: "Lemah",
    medium: "Sederhana",
    strong: "Kuat",
    reset: "Tetapkan Semula Kata Laluan",
    resetting: "Sedang menetapkan semula kata laluan...",
    requiredPassword: "Sila masukkan kata laluan baharu.",
    weakPassword: "Kata laluan tidak memenuhi keperluan.",
    passwordTooLong:
      "Kata laluan melebihi had maksimum 72 bait.",
    requiredConfirm: "Sila sahkan kata laluan baharu.",
    mismatch: "Kata laluan tidak sepadan.",
    privacy: "Keselamatan akaun anda penting.",
    requestAgain: "Minta pautan tetapan semula baharu",
    invalidAuthorization:
      "Kebenaran tetapan semula tidak sah, telah tamat tempoh atau telah digunakan. Sila minta pautan baharu.",
    resetFailed:
      "Tetapan semula kata laluan tidak dapat disahkan. Sila cuba log masuk atau minta pautan baharu.",
    successTitle: "Kata laluan berjaya ditetapkan semula",
    successDescription:
      "Kata laluan anda telah dikemas kini. Sila log masuk menggunakan kata laluan baharu.",
    sessionWarning:
      "Kata laluan telah dikemas kini, tetapi pembatalan semua sesi terdahulu tidak dapat disahkan.",
    signIn: "Log Masuk",
    copyright: "Hak cipta terpelihara.",
  },
} as const;

type PasswordError =
  | "requiredPassword"
  | "weakPassword"
  | "passwordTooLong";

type ConfirmError =
  | "requiredConfirm"
  | "mismatch";

type RequestError =
  | "invalidAuthorization"
  | "resetFailed";

export default function ResetPasswordPage() {
  const { language } = useLanguage();

  const t = translations[language];

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] =
    useState("");

  const [showPassword, setShowPassword] =
    useState(false);

  const [
    showConfirmPassword,
    setShowConfirmPassword,
  ] = useState(false);

  const [passwordError, setPasswordError] =
    useState<PasswordError | null>(null);

  const [confirmError, setConfirmError] =
    useState<ConfirmError | null>(null);

  const [requestError, setRequestError] =
    useState<RequestError | null>(null);

  const [loading, setLoading] =
    useState(false);

  const [completed, setCompleted] =
    useState(false);

  const [requiresNewLink, setRequiresNewLink] =
    useState(false);

  const [sessionsRevoked, setSessionsRevoked] =
    useState(false);

  const submitting = useRef(false);

  const requirements = [
    {
      label: t.minLength,
      passed: password.length >= 8,
    },
    {
      label: t.uppercase,
      passed: /[A-Z]/.test(password),
    },
    {
      label: t.lowercase,
      passed: /[a-z]/.test(password),
    },
    {
      label: t.number,
      passed: /[0-9]/.test(password),
    },
  ];

  const passedRequirements =
    requirements.filter(
      (requirement) => requirement.passed
    ).length;

  const strength =
    passedRequirements <= 2
      ? "weak"
      : passedRequirements === 3
        ? "medium"
        : "strong";

  const strengthColor =
    strength === "weak"
      ? "bg-red-500"
      : strength === "medium"
        ? "bg-amber-500"
        : "bg-green-600";

  const strengthTextColor =
    strength === "weak"
      ? "text-red-600"
      : strength === "medium"
        ? "text-amber-600"
        : "text-green-700";

  function clearPasswords() {
    setPassword("");
    setConfirmPassword("");
    setShowPassword(false);
    setShowConfirmPassword(false);
  }

  async function handleReset(
    e: FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();

    if (
      submitting.current ||
      completed ||
      requiresNewLink
    ) {
      return;
    }

    setPasswordError(null);
    setConfirmError(null);
    setRequestError(null);

    let valid = true;

    if (!password) {
      setPasswordError("requiredPassword");
      valid = false;

    } else if (
      new TextEncoder().encode(password).length > 72
    ) {
      setPasswordError("passwordTooLong");
      valid = false;

    } else if (
      passedRequirements !== requirements.length
    ) {
      setPasswordError("weakPassword");
      valid = false;
    }

    if (!confirmPassword) {
      setConfirmError("requiredConfirm");
      valid = false;

    } else if (password !== confirmPassword) {
      setConfirmError("mismatch");
      valid = false;
    }

    if (!valid) {
      return;
    }

    submitting.current = true;
    setLoading(true);

    try {
      const response = await fetch(
        "/api/auth/reset-password",
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
          },

          credentials: "same-origin",
          cache: "no-store",

          body: JSON.stringify({
            password,
          }),
        }
      );

      const result = await response
        .json()
        .catch(() => null);

      if (
        response.ok &&
        result?.success === true
      ) {
        setSessionsRevoked(
          result.sessionsRevoked === true
        );

        clearPasswords();
        setCompleted(true);

        return;
      }

      if (
        result?.code === "invalidAuthorization"
      ) {
        clearPasswords();
        setRequestError("invalidAuthorization");
        setRequiresNewLink(true);

        return;
      }

      if (
        result?.code === "invalidPassword"
      ) {
        setPasswordError("weakPassword");
        return;
      }

      clearPasswords();
      setRequestError("resetFailed");
      setRequiresNewLink(true);

    } catch {
      clearPasswords();
      setRequestError("resetFailed");
      setRequiresNewLink(true);

    } finally {
      submitting.current = false;
      setLoading(false);
    }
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

                {completed ? (
                  <CheckCircle2 size={38} />
                ) : (
                  <KeyRound size={38} />
                )}

              </div>

              <h1 className="mt-6 text-3xl font-bold tracking-tight">

                {completed
                  ? t.successTitle
                  : t.title}

              </h1>

              <p className="mt-3 text-sm leading-relaxed text-[#68786F]">

                {completed
                  ? t.successDescription
                  : t.subtitle}

              </p>

            </div>

            {/* Success Message */}

            {completed && (

              <div className="mt-8 space-y-4">

                <div
                  role="status"
                  className="flex items-start gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm leading-relaxed text-green-800"
                >

                  <CheckCircle2
                    size={22}
                    className="shrink-0"
                  />

                  <p>{t.successDescription}</p>

                </div>

                {!sessionsRevoked && (

                  <div
                    role="alert"
                    className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-relaxed text-amber-800"
                  >

                    <AlertCircle
                      size={20}
                      className="shrink-0"
                    />

                    <p>{t.sessionWarning}</p>

                  </div>

                )}

                <Link
                  href="/login"
                  replace
                  className="flex min-h-14 w-full items-center justify-center gap-3 rounded-xl bg-[#174D3B] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#21664E]"
                >

                  {t.signIn}

                  <ArrowRight size={20} />

                </Link>

              </div>

            )}

            {/* Reset Form */}

            {!completed && (

              <form
                onSubmit={handleReset}
                noValidate
                aria-busy={loading}
                className="mt-8 space-y-5"
              >

                {!requiresNewLink && (

                  <fieldset
                    disabled={loading}
                    className="min-w-0 space-y-5 disabled:opacity-70"
                  >

                    {/* New Password */}

                    <div>

                      <label
                        htmlFor="password"
                        className="mb-2 block text-sm font-semibold"
                      >

                        {t.password}

                      </label>

                      <div className="relative">

                        <LockKeyhole
                          size={20}
                          className="absolute left-4 top-1/2 -translate-y-1/2 text-[#819187]"
                        />

                        <input
                          id="password"
                          type={
                            showPassword
                              ? "text"
                              : "password"
                          }
                          autoComplete="new-password"
                          autoCapitalize="none"
                          spellCheck={false}
                          value={password}
                          maxLength={72}
                          onChange={(e) => {
                            setPassword(e.target.value);
                            setPasswordError(null);
                            setConfirmError(null);
                            setRequestError(null);
                          }}
                          placeholder={
                            t.passwordPlaceholder
                          }
                          required
                          aria-invalid={
                            passwordError !== null
                          }
                          aria-describedby={
                            passwordError
                              ? "password-error"
                              : undefined
                          }
                          className={`h-14 w-full rounded-xl border bg-white pl-12 pr-12 text-sm outline-none transition focus:ring-2 ${
                            passwordError
                              ? "border-red-400 focus:border-red-500 focus:ring-red-500/15"
                              : "border-[#DDE5DB] focus:border-[#51856A] focus:ring-[#51856A]/15"
                          }`}
                        />

                        <button
                          type="button"
                          onClick={() =>
                            setShowPassword(
                              !showPassword
                            )
                          }
                          aria-label={
                            showPassword
                              ? t.hidePassword
                              : t.showPassword
                          }
                          className="absolute right-4 top-1/2 -translate-y-1/2 text-[#68786F] hover:text-[#174D3B]"
                        >

                          {showPassword ? (
                            <EyeOff size={20} />
                          ) : (
                            <Eye size={20} />
                          )}

                        </button>

                      </div>

                      {passwordError && (

                        <div
                          id="password-error"
                          role="alert"
                          className="mt-2 flex items-start gap-2 text-xs text-red-600"
                        >

                          <AlertCircle
                            size={16}
                            className="shrink-0"
                          />

                          {t[passwordError]}

                        </div>

                      )}

                    </div>

                    {/* Password Strength */}

                    {password.length > 0 && (

                      <div>

                        <div className="mb-2 flex items-center justify-between gap-2 text-xs">

                          <span className="text-[#68786F]">

                            {t.strength}

                          </span>

                          <span
                            className={`font-semibold ${strengthTextColor}`}
                          >

                            {t[strength]}

                          </span>

                        </div>

                        <div className="grid grid-cols-4 gap-1.5">

                          {[1, 2, 3, 4].map(
                            (level) => (

                              <div
                                key={level}
                                className={`h-1.5 rounded-full transition-colors ${
                                  level <= passedRequirements
                                    ? strengthColor
                                    : "bg-[#E4E9E1]"
                                }`}
                              />

                            )
                          )}

                        </div>

                      </div>

                    )}

                    {/* Password Requirements */}

                    <div className="rounded-xl border border-[#DDE5DB] bg-[#F7F8F3] p-4">

                      <p className="mb-3 text-xs font-semibold">

                        {t.requirements}

                      </p>

                      <div className="space-y-2">

                        {requirements.map(
                          (requirement) => (

                            <div
                              key={requirement.label}
                              className={`flex items-center gap-2 text-xs ${
                                requirement.passed
                                  ? "text-green-700"
                                  : "text-[#68786F]"
                              }`}
                            >

                              {requirement.passed ? (

                                <CheckCircle2
                                  size={16}
                                  className="shrink-0"
                                />

                              ) : (

                                <div className="h-4 w-4 shrink-0 rounded-full border border-[#B9C6BC]" />

                              )}

                              {requirement.label}

                            </div>

                          )
                        )}

                      </div>

                    </div>

                    {/* Confirm Password */}

                    <div>

                      <label
                        htmlFor="confirm-password"
                        className="mb-2 block text-sm font-semibold"
                      >

                        {t.confirmPassword}

                      </label>

                      <div className="relative">

                        <LockKeyhole
                          size={20}
                          className="absolute left-4 top-1/2 -translate-y-1/2 text-[#819187]"
                        />

                        <input
                          id="confirm-password"
                          type={
                            showConfirmPassword
                              ? "text"
                              : "password"
                          }
                          autoComplete="new-password"
                          autoCapitalize="none"
                          spellCheck={false}
                          value={confirmPassword}
                          maxLength={72}
                          onChange={(e) => {
                            setConfirmPassword(
                              e.target.value
                            );

                            setConfirmError(null);
                            setRequestError(null);
                          }}
                          placeholder={
                            t.confirmPlaceholder
                          }
                          required
                          aria-invalid={
                            confirmError !== null
                          }
                          aria-describedby={
                            confirmError
                              ? "confirm-error"
                              : undefined
                          }
                          className={`h-14 w-full rounded-xl border bg-white pl-12 pr-12 text-sm outline-none transition focus:ring-2 ${
                            confirmError
                              ? "border-red-400 focus:border-red-500 focus:ring-red-500/15"
                              : "border-[#DDE5DB] focus:border-[#51856A] focus:ring-[#51856A]/15"
                          }`}
                        />

                        <button
                          type="button"
                          onClick={() =>
                            setShowConfirmPassword(
                              !showConfirmPassword
                            )
                          }
                          aria-label={
                            showConfirmPassword
                              ? t.hidePassword
                              : t.showPassword
                          }
                          className="absolute right-4 top-1/2 -translate-y-1/2 text-[#68786F] hover:text-[#174D3B]"
                        >

                          {showConfirmPassword ? (
                            <EyeOff size={20} />
                          ) : (
                            <Eye size={20} />
                          )}

                        </button>

                      </div>

                      {confirmError && (

                        <div
                          id="confirm-error"
                          role="alert"
                          className="mt-2 flex items-start gap-2 text-xs text-red-600"
                        >

                          <AlertCircle
                            size={16}
                            className="shrink-0"
                          />

                          {t[confirmError]}

                        </div>

                      )}

                    </div>

                  </fieldset>

                )}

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

                {/* Reset Button */}

                {!requiresNewLink && (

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

                        {t.resetting}

                      </>

                    ) : (

                      <>

                        {t.reset}

                        <ArrowRight
                          size={20}
                          className="shrink-0"
                        />

                      </>

                    )}

                  </button>

                )}

              </form>

            )}

            {/* Request New Link */}

            {!completed && (

              <div className="mt-7 border-t border-[#DDE5DB] pt-6 text-center text-sm">

                <Link
                  href="/forgot-password"
                  className="font-bold text-[#174D3B] hover:underline"
                >

                  {t.requestAgain}

                </Link>

              </div>

            )}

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