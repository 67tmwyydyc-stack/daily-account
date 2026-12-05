
"use client";

import { useState, useRef, type FormEvent } from "react";
import Link from "next/link";
import {
  Wallet,
  UserRound,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  ShieldCheck,
  XCircle,
  AlertCircle,
  LoaderCircle,
} from "lucide-react";

import { useLanguage } from "@/lib/language";
import LanguageSwitcher from "@/components/language-switcher";
import { isValidEmail, normalizeEmail } from "@/lib/validation";
import {
  createClient,
  setRememberMePreference,
  getRememberMePreference,
} from "@/lib/supabase/client";

const translations = {
  en: {
    back: "Back to home",
    title: "Create your account",
    subtitle: "Start managing your daily finances for free.",
    name: "Full name",
    namePlaceholder: "Enter your full name",
    email: "Email address",
    emailPlaceholder: "Enter your email",
    password: "Password",
    passwordPlaceholder: "Create a password",
    confirm: "Confirm password",
    confirmPlaceholder: "Enter your password again",
    strength: "Password strength",
    weak: "Weak",
    medium: "Medium",
    strong: "Strong",
    rule1: "At least 8 characters",
    rule2: "Contains uppercase and lowercase letters",
    rule3: "Contains a number",
    rule4: "Contains a special character",
    agree: "I agree to the Terms of Service and Privacy Policy.",
    register: "Create Account",
    googleRegister: "Sign up with Google",
    googleConnecting: "Connecting to Google...",
    googleFailed: "Google sign-up failed. Please try again.",
    or: "OR",
    registering: "Creating your account...",
    haveAccount: "Already have an account?",
    login: "Sign In",
    headline: "Start your journey to better finances.",
    description:
      "A simpler way to manage your money, your family and your business.",
    feature1: "Free personal accounting",
    feature2: "Share account books with your team",
    feature3: "Keep your financial records organized",
    feature4: "No credit card required",
    privacy: "Designed with privacy in mind",
    invalidName: "Please enter your full name.",
    requiredEmail: "Please enter your email address.",
    invalidEmail: "Please enter a valid email address.",
    shortPassword: "Password must contain at least 8 characters.",
    mismatch: "Passwords do not match.",
    agreeError: "Please accept the terms to continue.",
    weakPassword: "Please choose a stronger password.",
    rateLimit: "Too many requests. Please try again later.",
    registrationFailed:
      "Unable to complete registration. Please try again later.",
    registrationDisabled:
      "Registration is currently unavailable.",
    notice:
      "Registration request received. Please check your email for verification instructions. If you already have an account, please sign in.",
    accountCreated:
      "Your account has been created successfully.",
    termsNotice:
      "Draft agreement only. Legal documents will be available before launch.",
    show: "Show password",
    hide: "Hide password",
    copyright: "All rights reserved.",
  },

  zh: {
    back: "返回首页",
    title: "创建您的账号",
    subtitle: "免费开始管理您的每日财务。",
    name: "姓名",
    namePlaceholder: "请输入您的姓名",
    email: "电子邮箱",
    emailPlaceholder: "请输入电子邮箱",
    password: "密码",
    passwordPlaceholder: "请设置密码",
    confirm: "确认密码",
    confirmPlaceholder: "请再次输入密码",
    strength: "密码强度",
    weak: "弱",
    medium: "中等",
    strong: "强",
    rule1: "至少8个字符",
    rule2: "包含大写及小写英文字母",
    rule3: "包含数字",
    rule4: "包含特殊符号",
    agree: "我同意服务条款及隐私政策。",
    register: "创建账号",
    googleRegister: "使用 Google 注册",
    googleConnecting: "正在连接 Google...",
    googleFailed: "Google 注册失败，请重试。",
    or: "或",
    registering: "正在创建账号...",
    haveAccount: "已经拥有账号？",
    login: "立即登录",
    headline: "开启更轻松的财务管理之旅。",
    description:
      "用更简单的方式管理个人、家庭及公司的财务。",
    feature1: "个人记账免费使用",
    feature2: "与团队共享账本",
    feature3: "轻松整理财务记录",
    feature4: "无需信用卡",
    privacy: "重视您的财务隐私",
    invalidName: "请输入您的姓名。",
    requiredEmail: "请输入您的电子邮箱。",
    invalidEmail: "请输入有效的电子邮箱地址。",
    shortPassword: "密码必须至少包含8个字符。",
    mismatch: "两次输入的密码不一致。",
    agreeError: "请先同意服务条款。",
    weakPassword: "请设置一个更安全的密码。",
    rateLimit: "操作过于频繁，请稍后再试。",
    registrationFailed: "暂时无法完成注册，请稍后再试。",
    registrationDisabled: "目前暂时无法注册新账号。",
    notice:
      "注册请求已提交，请检查电子邮箱中的验证指引。如果您已经拥有账号，请直接登录。",
    accountCreated: "您的账号已成功创建。",
    termsNotice:
      "目前仅为测试条款，正式法律文件将在上线前提供。",
    show: "显示密码",
    hide: "隐藏密码",
    copyright: "版权所有。",
  },

  ms: {
    back: "Kembali ke laman utama",
    title: "Cipta akaun anda",
    subtitle: "Mula mengurus kewangan harian secara percuma.",
    name: "Nama penuh",
    namePlaceholder: "Masukkan nama penuh anda",
    email: "Alamat e-mel",
    emailPlaceholder: "Masukkan e-mel anda",
    password: "Kata laluan",
    passwordPlaceholder: "Cipta kata laluan",
    confirm: "Sahkan kata laluan",
    confirmPlaceholder: "Masukkan semula kata laluan",
    strength: "Kekuatan kata laluan",
    weak: "Lemah",
    medium: "Sederhana",
    strong: "Kuat",
    rule1: "Sekurang-kurangnya 8 aksara",
    rule2: "Mengandungi huruf besar dan kecil",
    rule3: "Mengandungi nombor",
    rule4: "Mengandungi aksara khas",
    agree: "Saya bersetuju dengan Terma Perkhidmatan dan Dasar Privasi.",
    register: "Daftar Akaun",
    googleRegister: "Daftar dengan Google",
    googleConnecting: "Sedang menyambung ke Google...",
    googleFailed: "Pendaftaran Google gagal. Sila cuba lagi.",
    or: "ATAU",
    registering: "Sedang mencipta akaun...",
    haveAccount: "Sudah mempunyai akaun?",
    login: "Log Masuk",
    headline: "Mulakan perjalanan kewangan yang lebih baik.",
    description:
      "Cara yang lebih mudah untuk mengurus kewangan peribadi, keluarga dan perniagaan.",
    feature1: "Perakaunan peribadi percuma",
    feature2: "Kongsi buku akaun dengan pasukan",
    feature3: "Rekod kewangan yang teratur",
    feature4: "Kad kredit tidak diperlukan",
    privacy: "Direka dengan mengutamakan privasi",
    invalidName: "Sila masukkan nama penuh anda.",
    requiredEmail: "Sila masukkan alamat e-mel anda.",
    invalidEmail: "Sila masukkan alamat e-mel yang sah.",
    shortPassword:
      "Kata laluan mesti mempunyai sekurang-kurangnya 8 aksara.",
    mismatch: "Kata laluan tidak sepadan.",
    agreeError: "Sila bersetuju dengan terma untuk meneruskan.",
    weakPassword: "Sila pilih kata laluan yang lebih kukuh.",
    rateLimit: "Terlalu banyak permintaan. Sila cuba lagi kemudian.",
    registrationFailed:
      "Pendaftaran tidak dapat diselesaikan. Sila cuba lagi kemudian.",
    registrationDisabled:
      "Pendaftaran tidak tersedia buat masa ini.",
    notice:
      "Permintaan pendaftaran diterima. Sila semak e-mel anda untuk arahan pengesahan. Jika anda sudah mempunyai akaun, sila log masuk.",
    accountCreated: "Akaun anda telah berjaya dicipta.",
    termsNotice:
      "Terma percubaan sahaja. Dokumen rasmi akan disediakan sebelum pelancaran.",
    show: "Tunjukkan kata laluan",
    hide: "Sembunyikan kata laluan",
    copyright: "Hak cipta terpelihara.",
  },
};

type MessageKey =
  | "invalidName"
  | "shortPassword"
  | "mismatch"
  | "agreeError"
  | "weakPassword"
  | "rateLimit"
  | "registrationFailed"
  | "registrationDisabled"
  | "notice"
  | "accountCreated"
  | "googleFailed";

type EmailError =
  | "requiredEmail"
  | "invalidEmail";

export default function RegisterPage() {
  const { language } = useLanguage();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] =
    useState(false);

  const [agreed, setAgreed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [completed, setCompleted] = useState(false);

  const submitting = useRef(false);

  const [message, setMessage] =
    useState<MessageKey | null>(null);

  const [emailError, setEmailError] =
    useState<EmailError | null>(null);

  const t = translations[language];

  const isError =
    message !== null &&
    message !== "notice" &&
    message !== "accountCreated";

  const passwordRules = [
    {
      label: t.rule1,
      passed: password.length >= 8,
    },
    {
      label: t.rule2,
      passed: /[A-Z]/.test(password) && /[a-z]/.test(password),
    },
    {
      label: t.rule3,
      passed: /[0-9]/.test(password),
    },
    {
      label: t.rule4,
      passed: /[^A-Za-z0-9\s]/.test(password),
    },
  ];

  const strength = passwordRules.filter(
    (rule) => rule.passed
  ).length;

  const strengthLabel =
    password.length < 8 || strength <= 1
      ? t.weak
      : strength <= 3
        ? t.medium
        : t.strong;

  const strengthColor =
    password.length < 8 || strength <= 1
      ? "bg-red-500"
      : strength <= 3
        ? "bg-amber-500"
        : "bg-green-600";

  async function handleGoogleRegister() {
    if (submitting.current || completed) {
      return;
    }

    setMessage(null);
    setEmailError(null);

    if (!agreed) {
      setMessage("agreeError");
      return;
    }

    submitting.current = true;
    setGoogleLoading(true);

    const previousRememberMe = getRememberMePreference();

    try {
      setRememberMePreference(false);

      const supabase = createClient();

      const { data, error } =
        await supabase.auth.signInWithOAuth({
          provider: "google",
          options: {
            redirectTo:
              `${window.location.origin}/auth/callback?next=/dashboard`,
            queryParams: {
              prompt: "select_account",
            },
            skipBrowserRedirect: true,
          },
        });

      if (error || !data.url) {
        throw new Error("Google registration failed");
      }

      window.location.assign(data.url);
    } catch {
      setRememberMePreference(previousRememberMe);
      setMessage("googleFailed");
      setGoogleLoading(false);
      submitting.current = false;
    }
  }

  async function handleRegister(
    e: FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();

    if (submitting.current || completed) {
      return;
    }

    setMessage(null);
    setEmailError(null);

    const cleanName = name.trim();
    const cleanEmail = normalizeEmail(email);

    if (!cleanName) {
      setMessage("invalidName");
      return;
    }

    if (!cleanEmail) {
      setEmailError("requiredEmail");
      return;
    }

    if (!isValidEmail(cleanEmail)) {
      setEmailError("invalidEmail");
      return;
    }

    if (password.length < 8) {
      setMessage("shortPassword");
      return;
    }

    if (password !== confirmPassword) {
      setMessage("mismatch");
      return;
    }

    if (!agreed) {
      setMessage("agreeError");
      return;
    }

    submitting.current = true;
    setLoading(true);

    try {
      const supabase = createClient();

      const { data, error } = await supabase.auth.signUp({
        email: cleanEmail,
        password: password,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback`,
          data: {
            full_name: cleanName,
            preferred_language: language,
          },
        },
      });

      if (error) {
        if (
          error.status === 429 ||
          error.code === "over_email_send_rate_limit" ||
          error.code === "over_request_rate_limit"
        ) {
          setMessage("rateLimit");
        } else if (error.code === "weak_password") {
          setMessage("weakPassword");
        } else if (error.code === "signup_disabled") {
          setMessage("registrationDisabled");
        } else if (error.code === "email_address_invalid") {
          setEmailError("invalidEmail");
        } else if (
          error.code === "user_already_exists" ||
          error.code === "email_exists"
        ) {
          setMessage("notice");
          setPassword("");
          setConfirmPassword("");
          setShowPassword(false);
          setShowConfirmPassword(false);
          setCompleted(true);
        } else {
          setMessage("registrationFailed");
        }

        return;
      }

      setName(cleanName);
      setEmail(cleanEmail);
      setPassword("");
      setConfirmPassword("");
      setShowPassword(false);
      setShowConfirmPassword(false);
      setCompleted(true);

      if (data.session) {
        setMessage("accountCreated");
      } else {
        setMessage("notice");
      }
    } catch {
      setMessage("registrationFailed");
    } finally {
      submitting.current = false;
      setLoading(false);
    }
  }

  const inputClass =
    "h-14 w-full rounded-xl border border-[#DDE5DB] bg-white pl-12 pr-4 text-sm outline-none transition focus:border-[#51856A] focus:ring-2 focus:ring-[#51856A]/15 disabled:cursor-not-allowed disabled:opacity-70";

  const iconClass =
    "absolute left-4 top-1/2 -translate-y-1/2 text-[#819187]";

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

        {/* Right Register Panel */}
        <section className="flex min-h-screen flex-col px-5 py-6 sm:px-10 lg:px-16">

          {/* Navigation */}
          <div className="flex flex-wrap items-center justify-between gap-4">

            <Link
              href="/"
              className="flex items-center gap-2 text-sm font-medium text-[#68786F] hover:text-[#174D3B]"
            >
              <ArrowLeft size={18} className="shrink-0" />
              {t.back}
            </Link>

            <LanguageSwitcher />

          </div>

          {/* Register Form */}
          <div className="flex flex-1 items-center justify-center py-10">

            <div className="w-full max-w-md">

              <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#174D3B] text-white">
                <Wallet size={34} />
              </div>

              <h2 className="text-4xl font-bold tracking-tight">
                {t.title}
              </h2>

              <p className="mt-3 text-[#68786F]">
                {t.subtitle}
              </p>

              <form
                onSubmit={handleRegister}
                noValidate
                aria-busy={loading || googleLoading}
                className="mt-8 space-y-5"
              >

                <fieldset
                  disabled={loading || googleLoading || completed}
                  className="min-w-0 space-y-5"
                >

                  {/* Full Name */}
                  <div>

                    <label
                      htmlFor="name"
                      className="mb-2 block text-sm font-semibold"
                    >
                      {t.name}
                    </label>

                    <div className="relative">

                      <UserRound
                        size={20}
                        className={iconClass}
                      />

                      <input
                        id="name"
                        type="text"
                        autoComplete="name"
                        value={name}
                        onChange={(e) => {
                          setName(e.target.value);
                          setMessage(null);
                        }}
                        placeholder={t.namePlaceholder}
                        required
                        maxLength={100}
                        className={inputClass}
                      />

                    </div>

                  </div>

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
                          setMessage(null);
                        }}
                        placeholder={t.emailPlaceholder}
                        required
                        maxLength={254}
                        aria-invalid={emailError !== null}
                        aria-describedby={
                          emailError ? "email-error" : undefined
                        }
                        className={`h-14 w-full rounded-xl border bg-white pl-12 pr-4 text-sm outline-none transition focus:ring-2 disabled:cursor-not-allowed disabled:opacity-70 ${
                          emailError
                            ? "border-red-400 focus:border-red-500 focus:ring-red-500/15"
                            : "border-[#DDE5DB] focus:border-[#51856A] focus:ring-[#51856A]/15"
                        }`}
                      />

                    </div>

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
                        className={iconClass}
                      />

                      <input
                        id="password"
                        type={showPassword ? "text" : "password"}
                        autoComplete="new-password"
                        value={password}
                        onChange={(e) => {
                          setPassword(e.target.value);
                          setMessage(null);
                        }}
                        placeholder={t.passwordPlaceholder}
                        required
                        className={`${inputClass} pr-12`}
                      />

                      <button
                        type="button"
                        aria-label={showPassword ? t.hide : t.show}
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

                    {/* Password Strength */}
                    {password.length > 0 && (
                      <div className="mt-4">

                        <div className="mb-2 flex justify-between text-xs">

                          <span className="text-[#68786F]">
                            {t.strength}
                          </span>

                          <span className="font-semibold">
                            {strengthLabel}
                          </span>

                        </div>

                        <div className="grid grid-cols-4 gap-2">

                          {[1, 2, 3, 4].map((level) => (
                            <div
                              key={level}
                              className={`h-1.5 rounded-full ${
                                level <= Math.max(1, strength)
                                  ? strengthColor
                                  : "bg-[#DDE5DB]"
                              }`}
                            />
                          ))}

                        </div>

                        <div className="mt-3 space-y-2">

                          {passwordRules.map((rule) => (
                            <div
                              key={rule.label}
                              className="flex items-center gap-2 text-xs"
                            >

                              {rule.passed ? (
                                <CheckCircle2
                                  size={15}
                                  className="shrink-0 text-green-600"
                                />
                              ) : (
                                <XCircle
                                  size={15}
                                  className="shrink-0 text-[#A0ADA3]"
                                />
                              )}

                              <span
                                className={
                                  rule.passed
                                    ? "text-green-700"
                                    : "text-[#68786F]"
                                }
                              >
                                {rule.label}
                              </span>

                            </div>
                          ))}

                        </div>

                      </div>
                    )}

                  </div>

                  {/* Confirm Password */}
                  <div>

                    <label
                      htmlFor="confirmPassword"
                      className="mb-2 block text-sm font-semibold"
                    >
                      {t.confirm}
                    </label>

                    <div className="relative">

                      <LockKeyhole
                        size={20}
                        className={iconClass}
                      />

                      <input
                        id="confirmPassword"
                        type={
                          showConfirmPassword ? "text" : "password"
                        }
                        autoComplete="new-password"
                        value={confirmPassword}
                        onChange={(e) => {
                          setConfirmPassword(e.target.value);
                          setMessage(null);
                        }}
                        placeholder={t.confirmPlaceholder}
                        required
                        className={`${inputClass} pr-12`}
                      />

                      <button
                        type="button"
                        aria-label={
                          showConfirmPassword ? t.hide : t.show
                        }
                        aria-pressed={showConfirmPassword}
                        onClick={() =>
                          setShowConfirmPassword(!showConfirmPassword)
                        }
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-[#819187] hover:text-[#174D3B]"
                      >
                        {showConfirmPassword ? (
                          <EyeOff size={20} />
                        ) : (
                          <Eye size={20} />
                        )}
                      </button>

                    </div>

                    {confirmPassword.length > 0 &&
                      password !== confirmPassword && (
                        <p className="mt-2 text-xs text-red-600">
                          {t.mismatch}
                        </p>
                      )}

                  </div>

                  {/* Terms Agreement */}
                  <div>

                    <label className="flex cursor-pointer items-start gap-3 text-sm leading-relaxed text-[#68786F]">

                      <input
                        type="checkbox"
                        checked={agreed}
                        onChange={(e) => {
                          setAgreed(e.target.checked);
                          setMessage(null);
                        }}
                        className="mt-1 h-4 w-4 shrink-0 accent-[#174D3B]"
                      />

                      <span>{t.agree}</span>

                    </label>

                    <p className="mt-2 pl-7 text-xs text-[#87948B]">
                      {t.termsNotice}
                    </p>

                  </div>

                </fieldset>

                {/* Register Button */}
                {!completed && (
                  <button
                    type="submit"
                    disabled={loading || googleLoading}
                    className="flex h-14 w-full items-center justify-center gap-3 rounded-xl bg-[#174D3B] font-semibold text-white transition hover:bg-[#21664E] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {loading ? (
                      <>
                        <LoaderCircle
                          size={20}
                          className="animate-spin"
                        />
                        {t.registering}
                      </>
                    ) : (
                      <>
                        {t.register}
                        <ArrowRight size={20} />
                      </>
                    )}
                  </button>
                )}

                {!completed && (
                  <>
                    <div className="flex items-center gap-4">
                      <div className="h-px flex-1 bg-[#DDE5DB]" />
                      <span className="text-xs font-medium text-[#87948B]">
                        {t.or}
                      </span>
                      <div className="h-px flex-1 bg-[#DDE5DB]" />
                    </div>

                    <button
                      type="button"
                      onClick={handleGoogleRegister}
                      disabled={loading || googleLoading}
                      className="flex h-14 w-full items-center justify-center gap-3 rounded-xl border border-[#DDE5DB] bg-white font-semibold text-[#173D30] transition hover:bg-[#F0F4EF] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {googleLoading ? (
                        <LoaderCircle
                          size={20}
                          className="animate-spin"
                        />
                      ) : (
                        <svg
                          viewBox="0 0 48 48"
                          width="22"
                          height="22"
                          aria-hidden="true"
                        >
                          <path fill="#4285F4" d="M43.6 24.5c0-1.4-.1-2.8-.4-4.1H24v7.8h11a9.4 9.4 0 0 1-4.1 6.2v5h6.6c3.9-3.6 6.1-8.8 6.1-14.9Z" />
                          <path fill="#34A853" d="M24 44c5.5 0 10.1-1.8 13.5-4.6l-6.6-5c-1.8 1.2-4.1 1.9-6.9 1.9-5.3 0-9.8-3.6-11.4-8.4H5.8v5.2A20 20 0 0 0 24 44Z" />
                          <path fill="#FBBC05" d="M12.6 27.9a12 12 0 0 1 0-7.8v-5.2H5.8a20 20 0 0 0 0 18.2Z" />
                          <path fill="#EA4335" d="M24 11.7c3 0 5.6 1 7.7 3l5.8-5.8A19.2 19.2 0 0 0 24 4 20 20 0 0 0 5.8 14.9l6.8 5.2c1.6-4.8 6.1-8.4 11.4-8.4Z" />
                        </svg>
                      )}

                      {googleLoading
                        ? t.googleConnecting
                        : t.googleRegister}
                    </button>
                  </>
                )}

                {/* Registration Message */}
                {message && (
                  <div
                    role={isError ? "alert" : "status"}
                    className={`rounded-xl border p-4 text-center text-sm ${
                      isError
                        ? "border-red-200 bg-red-50 text-red-700"
                        : "border-green-200 bg-green-50 text-green-800"
                    }`}
                  >

                    <div className="mb-2 flex justify-center">
                      {isError ? (
                        <AlertCircle size={24} />
                      ) : (
                        <CheckCircle2 size={28} />
                      )}
                    </div>

                    {t[message]}

                  </div>
                )}

              </form>

              {/* Login Link */}
              <div className="mt-7 border-t border-[#DDE5DB] pt-6 text-center text-sm text-[#68786F]">

                {t.haveAccount}{" "}

                <Link
                  href="/login"
                  className="font-bold text-[#174D3B] hover:underline"
                >
                  {t.login}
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
