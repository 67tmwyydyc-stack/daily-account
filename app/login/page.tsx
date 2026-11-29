
"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import {
  Wallet,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

import { useLanguage } from "@/lib/language";
import LanguageSwitcher from "@/components/language-switcher";
import { isValidEmail, normalizeEmail } from "@/lib/validation";

const translations = {
  en: {
    back: "Back to home",
    welcome: "Welcome back",
    subtitle: "Sign in to manage your daily finances.",
    email: "Email address",
    emailPlaceholder: "Enter your email",
    password: "Password",
    passwordPlaceholder: "Enter your password",
    remember: "Remember me",
    forgot: "Forgot password?",
    login: "Sign In",
    noAccount: "Don't have an account?",
    register: "Create an account",
    headline: "A clearer view of your finances.",
    description:
      "Manage your daily income, expenses and account books in one place.",
    feature1: "Simple daily accounting",
    feature2: "Personal and business account books",
    feature3: "Organized receipts and transactions",
    feature4: "Access from your phone or computer",
    privacy: "Designed with privacy in mind",
    notice:
      "Form validation successful. Login is not connected yet.",
    showPassword: "Show password",
    hidePassword: "Hide password",
    copyright: "All rights reserved.",
    requiredEmail: "Please enter your email address.",
    invalidEmail: "Please enter a valid email address.",
    requiredPassword: "Please enter your password.",
  },

  zh: {
    back: "返回首页",
    welcome: "欢迎回来",
    subtitle: "登录账号，轻松管理每日财务。",
    email: "电子邮箱",
    emailPlaceholder: "请输入电子邮箱",
    password: "密码",
    passwordPlaceholder: "请输入密码",
    remember: "记住我",
    forgot: "忘记密码？",
    login: "登录",
    noAccount: "还没有账号？",
    register: "立即注册",
    headline: "让你的财务更加清晰。",
    description:
      "在同一个平台管理每日收入、支出及所有账本。",
    feature1: "简单方便的每日记账",
    feature2: "个人及商业账本",
    feature3: "统一管理账单及交易记录",
    feature4: "支持手机及电脑使用",
    privacy: "重视您的财务隐私",
    notice: "表单验证成功，登录系统尚未连接。",
    showPassword: "显示密码",
    hidePassword: "隐藏密码",
    copyright: "版权所有。",
    requiredEmail: "请输入您的电子邮箱。",
    invalidEmail: "请输入有效的电子邮箱地址。",
    requiredPassword: "请输入您的密码。",
  },

  ms: {
    back: "Kembali ke laman utama",
    welcome: "Selamat kembali",
    subtitle: "Log masuk untuk mengurus kewangan harian anda.",
    email: "Alamat e-mel",
    emailPlaceholder: "Masukkan e-mel anda",
    password: "Kata laluan",
    passwordPlaceholder: "Masukkan kata laluan",
    remember: "Ingat saya",
    forgot: "Lupa kata laluan?",
    login: "Log Masuk",
    noAccount: "Belum mempunyai akaun?",
    register: "Daftar akaun",
    headline: "Urus kewangan dengan lebih jelas.",
    description:
      "Urus pendapatan, perbelanjaan dan buku akaun harian anda di satu tempat.",
    feature1: "Perakaunan harian yang mudah",
    feature2: "Buku akaun peribadi dan perniagaan",
    feature3: "Resit dan transaksi yang teratur",
    feature4: "Akses melalui telefon atau komputer",
    privacy: "Direka dengan mengutamakan privasi",
    notice:
      "Pengesahan borang berjaya. Sistem log masuk belum disambungkan.",
    showPassword: "Tunjukkan kata laluan",
    hidePassword: "Sembunyikan kata laluan",
    copyright: "Hak cipta terpelihara.",
    requiredEmail: "Sila masukkan alamat e-mel anda.",
    invalidEmail: "Sila masukkan alamat e-mel yang sah.",
    requiredPassword: "Sila masukkan kata laluan anda.",
  },
};

type EmailError = "requiredEmail" | "invalidEmail";
type PasswordError = "requiredPassword";

export default function LoginPage() {
  const { language } = useLanguage();

  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [showNotice, setShowNotice] = useState(false);

  const [emailError, setEmailError] =
    useState<EmailError | null>(null);

  const [passwordError, setPasswordError] =
    useState<PasswordError | null>(null);

  const t = translations[language];

  function handleLogin(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setShowNotice(false);
    setEmailError(null);
    setPasswordError(null);

    const cleanEmail = normalizeEmail(email);

    let hasError = false;

    if (!cleanEmail) {
      setEmailError("requiredEmail");
      hasError = true;
    } else if (!isValidEmail(cleanEmail)) {
      setEmailError("invalidEmail");
      hasError = true;
    }

    if (!password) {
      setPasswordError("requiredPassword");
      hasError = true;
    }

    if (hasError) {
      return;
    }

    setEmail(cleanEmail);
    setShowNotice(true);
  }

  return (
    <main className="min-h-screen bg-[#F7F8F3] text-[#173D30]">

      <div className="grid min-h-screen lg:grid-cols-2">

        {/* Left Brand Panel */}
        <section className="relative hidden overflow-hidden bg-[#174D3B] p-12 text-white lg:flex lg:flex-col lg:justify-between xl:p-16">

          <div className="pointer-events-none absolute -right-40 -top-40 h-[500px] w-[500px] rounded-full border border-white/10" />

          <div className="pointer-events-none absolute -bottom-40 -left-40 h-[500px] w-[500px] rounded-full bg-white/5" />

          <Link
            href="/"
            className="relative z-10 flex items-center gap-3"
          >

            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/15">
              <Wallet size={27} />
            </div>

            <span className="text-2xl font-bold">
              Daily Account
            </span>

          </Link>

          <div className="relative z-10 max-w-xl">

            <h1 className="text-5xl font-bold leading-tight tracking-tight xl:text-6xl">
              {t.headline}
            </h1>

            <p className="mt-6 text-lg leading-relaxed text-[#C5DED0]">
              {t.description}
            </p>

            <div className="mt-10 space-y-5">

              {[
                t.feature1,
                t.feature2,
                t.feature3,
                t.feature4,
              ].map((feature) => (

                <div
                  key={feature}
                  className="flex items-center gap-3"
                >

                  <CheckCircle2
                    size={22}
                    className="shrink-0 text-[#A8D5B8]"
                  />

                  <span className="text-sm text-white/90">
                    {feature}
                  </span>

                </div>

              ))}

            </div>

          </div>

          <div className="relative z-10 flex items-center gap-2 text-sm text-[#C5DED0]">

            <ShieldCheck size={20} />
            {t.privacy}

          </div>

        </section>

        {/* Right Login Panel */}
        <section className="flex min-h-screen flex-col px-5 py-6 sm:px-10 lg:px-16">

          {/* Top Navigation */}
          <div className="flex flex-wrap items-center justify-between gap-4">

            <Link
              href="/"
              className="flex items-center gap-2 text-sm font-medium text-[#68786F] transition hover:text-[#174D3B]"
            >

              <ArrowLeft size={18} className="shrink-0" />
              {t.back}

            </Link>

            <LanguageSwitcher />

          </div>

          {/* Login Form */}
          <div className="flex flex-1 items-center justify-center py-12">

            <div className="w-full max-w-md">

              <div className="mb-8 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#174D3B] text-white">
                <Wallet size={34} />
              </div>

              <h2 className="text-4xl font-bold tracking-tight">
                {t.welcome}
              </h2>

              <p className="mt-3 text-[#68786F]">
                {t.subtitle}
              </p>

              <form
                onSubmit={handleLogin}
                noValidate
                className="mt-9 space-y-6"
              >

                {/* Email */}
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
                        emailError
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
                      onChange={(e) => {
                        setEmail(e.target.value);
                        setEmailError(null);
                        setShowNotice(false);
                      }}
                      placeholder={t.emailPlaceholder}
                      required
                      maxLength={254}
                      aria-invalid={emailError !== null}
                      aria-describedby={
                        emailError ? "email-error" : undefined
                      }
                      className={`h-14 w-full rounded-xl border bg-white pl-12 pr-4 text-sm outline-none transition focus:ring-2 ${
                        emailError
                          ? "border-red-400 focus:border-red-500 focus:ring-red-500/15"
                          : "border-[#DDE5DB] focus:border-[#51856A] focus:ring-[#51856A]/15"
                      }`}
                    />

                  </div>

                  {/* Email Error */}
                  {emailError && (

                    <div
                      id="email-error"
                      role="alert"
                      className="mt-2 flex items-start gap-2 text-xs text-red-600"
                    >

                      <AlertCircle
                        size={16}
                        className="shrink-0"
                      />

                      <span>{t[emailError]}</span>

                    </div>

                  )}

                </div>

                {/* Password */}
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
                      className={`absolute left-4 top-1/2 -translate-y-1/2 ${
                        passwordError
                          ? "text-red-500"
                          : "text-[#819187]"
                      }`}
                    />

                    <input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        setPasswordError(null);
                        setShowNotice(false);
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
                      aria-label={
                        showPassword
                          ? t.hidePassword
                          : t.showPassword
                      }
                      aria-pressed={showPassword}
                      onClick={() =>
                        setShowPassword(!showPassword)
                      }
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-[#819187] hover:text-[#174D3B]"
                    >

                      {showPassword ? (
                        <EyeOff size={20} />
                      ) : (
                        <Eye size={20} />
                      )}

                    </button>

                  </div>

                  {/* Password Error */}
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

                      <span>{t[passwordError]}</span>

                    </div>

                  )}

                </div>

                {/* Remember Me and Forgot Password */}
                <div className="flex flex-wrap items-center justify-between gap-3 text-sm">

                  <label className="flex cursor-pointer items-center gap-2 text-[#68786F]">

                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => {
                        setRememberMe(e.target.checked);
                        setShowNotice(false);
                      }}
                      className="h-4 w-4 accent-[#174D3B]"
                    />

                    {t.remember}

                  </label>

                  <Link
                    href="/forgot-password"
                    className="font-semibold text-[#174D3B] hover:underline"
                  >
                    {t.forgot}
                  </Link>

                </div>

                {/* Login Button */}
                <button
                  type="submit"
                  className="flex h-14 w-full items-center justify-center gap-3 rounded-xl bg-[#174D3B] font-semibold text-white transition hover:bg-[#21664E] active:scale-[0.99]"
                >

                  {t.login}
                  <ArrowRight size={20} />

                </button>

                {/* Development Notice */}
                {showNotice && (

                  <div
                    role="status"
                    className="rounded-xl border border-[#DDE5DB] bg-[#E5EFE7] p-4 text-center text-sm text-[#174D3B]"
                  >

                    {t.notice}

                  </div>

                )}

              </form>

              {/* Register Link */}
              <div className="mt-8 border-t border-[#DDE5DB] pt-7 text-center text-sm text-[#68786F]">

                {t.noAccount}{" "}

                <Link
                  href="/register"
                  className="font-bold text-[#174D3B] hover:underline"
                >
                  {t.register}
                </Link>

              </div>

            </div>

          </div>

          {/* Footer */}
          <footer className="pb-3 text-center text-xs text-[#87948B]">

            © 2026 Daily Account. {t.copyright}

          </footer>

        </section>

      </div>

    </main>
  );
}
