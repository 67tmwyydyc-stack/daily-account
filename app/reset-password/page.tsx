
"use client";

import { useState, type FormEvent } from "react";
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
    requiredPassword: "Please enter your new password.",
    weakPassword: "Your password does not meet the requirements.",
    requiredConfirm: "Please confirm your new password.",
    mismatch: "Passwords do not match.",
    privacy: "Your account security matters.",
    requestAgain: "Request a new reset link",
    authorizationPending:
      "Password reset authorization is not enabled yet.",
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
    requiredPassword: "请输入您的新密码。",
    weakPassword: "您的密码尚未满足安全要求。",
    requiredConfirm: "请确认您的新密码。",
    mismatch: "两次输入的密码不一致。",
    privacy: "我们重视您的账号安全。",
    requestAgain: "重新申请密码重设链接",
    authorizationPending:
      "密码重设授权功能尚未启用。",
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
    requiredPassword: "Sila masukkan kata laluan baharu.",
    weakPassword: "Kata laluan tidak memenuhi keperluan.",
    requiredConfirm: "Sila sahkan kata laluan baharu.",
    mismatch: "Kata laluan tidak sepadan.",
    privacy: "Keselamatan akaun anda penting.",
    requestAgain: "Minta pautan tetapan semula baharu",
    authorizationPending:
      "Kebenaran tetapan semula kata laluan belum diaktifkan.",
    copyright: "Hak cipta terpelihara.",
  },
} as const;

type PasswordError =
  | "requiredPassword"
  | "weakPassword";

type ConfirmError =
  | "requiredConfirm"
  | "mismatch";

export default function ResetPasswordPage() {
  const { language } = useLanguage();

  const t = translations[language];

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] =
    useState(false);

  const [passwordError, setPasswordError] =
    useState<PasswordError | null>(null);

  const [confirmError, setConfirmError] =
    useState<ConfirmError | null>(null);

  const [authorizationNotice, setAuthorizationNotice] =
    useState(false);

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

  const passedRequirements = requirements.filter(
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

  function handleReset(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setPasswordError(null);
    setConfirmError(null);
    setAuthorizationNotice(false);

    let valid = true;

    if (!password) {
      setPasswordError("requiredPassword");
      valid = false;
    } else if (passedRequirements !== requirements.length) {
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

    // Password modification remains disabled until
    // server-side recovery authorization is implemented.

    setAuthorizationNotice(true);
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
              className="mt-8 space-y-5"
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
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    autoCapitalize="none"
                    spellCheck={false}
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setPasswordError(null);
                      setConfirmError(null);
                      setAuthorizationNotice(false);
                    }}
                    placeholder={t.passwordPlaceholder}
                    required
                    aria-invalid={passwordError !== null}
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
                      setShowPassword(!showPassword)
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

                    {[1, 2, 3, 4].map((level) => (

                      <div
                        key={level}
                        className={`h-1.5 rounded-full transition-colors ${
                          level <= passedRequirements
                            ? strengthColor
                            : "bg-[#E4E9E1]"
                        }`}
                      />

                    ))}

                  </div>

                </div>

              )}

              {/* Password Requirements */}

              <div className="rounded-xl border border-[#DDE5DB] bg-[#F7F8F3] p-4">

                <p className="mb-3 text-xs font-semibold">

                  {t.requirements}

                </p>

                <div className="space-y-2">

                  {requirements.map((requirement) => (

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

                  ))}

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
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      setConfirmError(null);
                      setAuthorizationNotice(false);
                    }}
                    placeholder={t.confirmPlaceholder}
                    required
                    aria-invalid={confirmError !== null}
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

              {/* Authorization Notice */}

              {authorizationNotice && (

                <div
                  role="status"
                  className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-relaxed text-amber-800"
                >

                  <ShieldCheck
                    size={20}
                    className="shrink-0"
                  />

                  <p>{t.authorizationPending}</p>

                </div>

              )}

              {/* Reset Button */}

              <button
                type="submit"
                className="flex min-h-14 w-full items-center justify-center gap-3 rounded-xl bg-[#174D3B] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#21664E] active:scale-[0.99]"
              >

                {t.reset}

                <ArrowRight
                  size={20}
                  className="shrink-0"
                />

              </button>

            </form>

            {/* Request New Link */}

            <div className="mt-7 border-t border-[#DDE5DB] pt-6 text-center text-sm">

              <Link
                href="/forgot-password"
                className="font-bold text-[#174D3B] hover:underline"
              >

                {t.requestAgain}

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
