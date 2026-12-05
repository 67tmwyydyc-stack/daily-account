
"use client";

import {
  Suspense,
  useState,
  useRef,
  type FormEvent,
} from "react";

import Link from "next/link";
import { useSearchParams } from "next/navigation";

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
  LoaderCircle,
} from "lucide-react";

import { useLanguage } from "@/lib/language";
import LanguageSwitcher from "@/components/language-switcher";
import { isValidEmail, normalizeEmail } from "@/lib/validation";
import { createClient, setRememberMePreference, getRememberMePreference } from "@/lib/supabase/client";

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
    googleLogin: "Continue with Google",
    googleSigningIn: "Connecting to Google...",
    googleLoginFailed: "Google sign-in failed. Please try again.",
    or: "OR",
    signingIn: "Signing in...",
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
    showPassword: "Show password",
    hidePassword: "Hide password",
    copyright: "All rights reserved.",
    requiredEmail: "Please enter your email address.",
    invalidEmail: "Please enter a valid email address.",
    requiredPassword: "Please enter your password.",
    verificationSuccessTitle: "Email verification completed",
    verificationSuccess:
      "You can now continue to sign in to your account.",
    verificationFailedTitle: "Email verification failed",
    verificationFailed:
      "The verification link may be invalid or expired. Please open the latest verification email using the same browser you registered with.",
    invalidCredentials: "Incorrect email address or password.",
    emailNotConfirmed:
      "Please verify your email address before signing in.",
    rateLimit: "Too many requests. Please try again later.",
    loginFailed: "Unable to sign in. Please try again later.",
    loginSuccess: "You have successfully signed in.",
    redirecting: "Redirecting to your dashboard...",
    continueToDashboard: "Continue to Dashboard",
    rememberPending:
      "Stay signed in on this device. Avoid using this option on shared computers.",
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
    googleLogin: "使用 Google 登录",
    googleSigningIn: "正在连接 Google...",
    googleLoginFailed: "Google 登录失败，请重试。",
    or: "或",
    signingIn: "正在登录...",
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
    showPassword: "显示密码",
    hidePassword: "隐藏密码",
    copyright: "版权所有。",
    requiredEmail: "请输入您的电子邮箱。",
    invalidEmail: "请输入有效的电子邮箱地址。",
    requiredPassword: "请输入您的密码。",
    verificationSuccessTitle: "电子邮箱验证完成",
    verificationSuccess: "您现在可以继续登录您的账号。",
    verificationFailedTitle: "电子邮箱验证失败",
    verificationFailed:
      "验证链接可能无效或已经过期。请使用注册时的同一个浏览器打开最新的验证邮件。",
    invalidCredentials: "电子邮箱或密码错误。",
    emailNotConfirmed: "请先完成电子邮箱验证再登录。",
    rateLimit: "操作过于频繁，请稍后再试。",
    loginFailed: "暂时无法登录，请稍后再试。",
    loginSuccess: "您已成功登录账号。",
    redirecting: "正在进入财务管理后台...",
    continueToDashboard: "进入管理后台",
    rememberPending: "在此设备保持登录。公共或共用电脑请勿勾选。",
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
    googleLogin: "Teruskan dengan Google",
    googleSigningIn: "Sedang menyambung ke Google...",
    googleLoginFailed: "Log masuk Google gagal. Sila cuba lagi.",
    or: "ATAU",
    signingIn: "Sedang log masuk...",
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
    showPassword: "Tunjukkan kata laluan",
    hidePassword: "Sembunyikan kata laluan",
    copyright: "Hak cipta terpelihara.",
    requiredEmail: "Sila masukkan alamat e-mel anda.",
    invalidEmail: "Sila masukkan alamat e-mel yang sah.",
    requiredPassword: "Sila masukkan kata laluan anda.",
    verificationSuccessTitle: "Pengesahan e-mel selesai",
    verificationSuccess:
      "Anda kini boleh meneruskan log masuk ke akaun anda.",
    verificationFailedTitle: "Pengesahan e-mel gagal",
    verificationFailed:
      "Pautan pengesahan mungkin tidak sah atau telah tamat tempoh. Sila buka e-mel pengesahan terkini menggunakan pelayar yang sama semasa pendaftaran.",
    invalidCredentials: "Alamat e-mel atau kata laluan tidak betul.",
    emailNotConfirmed:
      "Sila sahkan alamat e-mel anda sebelum log masuk.",
    rateLimit: "Terlalu banyak permintaan. Sila cuba lagi kemudian.",
    loginFailed:
      "Tidak dapat log masuk. Sila cuba lagi kemudian.",
    loginSuccess: "Anda telah berjaya log masuk.",
    redirecting: "Sedang membuka papan pemuka anda...",
    continueToDashboard: "Teruskan ke Papan Pemuka",
    rememberPending:
      "Kekal log masuk pada peranti ini. Elakkan pilihan ini pada komputer yang dikongsi.",
  },
};

type EmailError = "requiredEmail" | "invalidEmail";

type PasswordError = "requiredPassword";

type LoginMessage =
  | "invalidCredentials"
  | "emailNotConfirmed"
  | "rateLimit"
  | "loginFailed"
  | "loginSuccess"
  | "googleLoginFailed";

/* Email Verification Message */

function VerificationMessage() {
  const { language } = useLanguage();
  const searchParams = useSearchParams();

  const t = translations[language];

  const verificationFailed =
    searchParams.get("error") === "verification_failed";

  const verificationSuccess =
    searchParams.get("verified") === "true";

  if (searchParams.get("error") === "google_login_failed") {
    return (
      <div
        role="alert"
        className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
      >
        {t.googleLoginFailed}
      </div>
    );
  }

  if (verificationFailed) {
    return (
      <div
        role="alert"
        className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4"
      >
        <div className="flex items-start gap-3">
          <AlertCircle
            size={24}
            className="mt-0.5 shrink-0 text-red-600"
          />

          <div>
            <h3 className="text-sm font-bold text-red-800">
              {t.verificationFailedTitle}
            </h3>

            <p className="mt-1 text-sm leading-relaxed text-red-700">
              {t.verificationFailed}
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (verificationSuccess) {
    return (
      <div
        role="status"
        className="mt-6 rounded-xl border border-green-200 bg-green-50 p-4"
      >
        <div className="flex items-start gap-3">
          <CheckCircle2
            size={24}
            className="mt-0.5 shrink-0 text-green-600"
          />

          <div>
            <h3 className="text-sm font-bold text-green-800">
              {t.verificationSuccessTitle}
            </h3>

            <p className="mt-1 text-sm leading-relaxed text-green-700">
              {t.verificationSuccess}
            </p>
          </div>
        </div>
      </div>
    );
  }

  return null;
}

/* Login Page */

export default function LoginPage() {
  const { language } = useLanguage();

  const [showPassword, setShowPassword] = useState(false);

  const [rememberMe, setRememberMe] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [completed, setCompleted] = useState(false);

  const submitting = useRef(false);

  const [message, setMessage] =
    useState<LoginMessage | null>(null);

  const [emailError, setEmailError] =
    useState<EmailError | null>(null);

  const [passwordError, setPasswordError] =
    useState<PasswordError | null>(null);

  const t = translations[language];

  const isError =
    message !== null && message !== "loginSuccess";

  async function handleGoogleLogin() {
    if (submitting.current || completed) {
      return;
    }

    submitting.current = true;
    setGoogleLoading(true);
    setMessage(null);
    setEmailError(null);
    setPasswordError(null);

    const previousRememberMe = getRememberMePreference();

    try {
      setRememberMePreference(rememberMe);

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
        throw new Error("Google sign-in failed");
      }

      window.location.assign(data.url);
    } catch {
      setRememberMePreference(previousRememberMe);
      setMessage("googleLoginFailed");
      setGoogleLoading(false);
      submitting.current = false;
    }
  }

  async function handleLogin(
    e: FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();

    if (submitting.current || completed) {
      return;
    }

    setMessage(null);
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

    submitting.current = true;
    setLoading(true);

    const previousRememberMe = getRememberMePreference();

    try {

      setRememberMePreference(rememberMe);

      const supabase = createClient();

      const { data, error } =
        await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password: password,
        });

      if (error) {
        setRememberMePreference(previousRememberMe);
        if (
          error.status === 429 ||
          error.code === "over_request_rate_limit"
        ) {
          setMessage("rateLimit");
        } else if (
          error.code === "email_not_confirmed"
        ) {
          setMessage("emailNotConfirmed");
        } else if (
          error.code === "invalid_credentials"
        ) {
          setMessage("invalidCredentials");
        } else {
          setMessage("loginFailed");
        }

        return;
      }

      if (!data.user || !data.session) {
        setRememberMePreference(previousRememberMe);
        setMessage("loginFailed");
        return;
      }

      // Authentication successful.
      setEmail(cleanEmail);
      setPassword("");
      setShowPassword(false);
      setCompleted(true);
      setMessage("loginSuccess");

      // Start a fresh request to the protected dashboard.
      // Replace the login page in browser history.
      window.location.replace("/dashboard");

    } catch {
      setRememberMePreference(previousRememberMe);
      setCompleted(false);
      setMessage("loginFailed");
    } finally {
      submitting.current = false;
      setLoading(false);
    }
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
              <ArrowLeft
                size={18}
                className="shrink-0"
              />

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

              {/* Email Verification Status */}

              {!completed && (
                <Suspense fallback={null}>
                  <VerificationMessage />
                </Suspense>
              )}

              <form
                onSubmit={handleLogin}
                noValidate
                aria-busy={loading || googleLoading || completed}
                className="mt-9 space-y-6"
              >

                <fieldset
                  disabled={loading || googleLoading || completed}
                  className="min-w-0 space-y-6"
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
                          setMessage(null);
                        }}
                        placeholder={t.emailPlaceholder}
                        required
                        maxLength={254}
                        aria-invalid={emailError !== null}
                        aria-describedby={
                          emailError
                            ? "email-error"
                            : undefined
                        }
                        className={`h-14 w-full rounded-xl border bg-white pl-12 pr-4 text-sm outline-none transition focus:ring-2 disabled:cursor-not-allowed disabled:opacity-70 ${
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
                        type={
                          showPassword
                            ? "text"
                            : "password"
                        }
                        autoComplete="current-password"
                        value={password}
                        onChange={(e) => {
                          setPassword(e.target.value);
                          setPasswordError(null);
                          setMessage(null);
                        }}
                        placeholder={t.passwordPlaceholder}
                        required
                        aria-invalid={passwordError !== null}
                        aria-describedby={
                          passwordError
                            ? "password-error"
                            : undefined
                        }
                        className={`h-14 w-full rounded-xl border bg-white pl-12 pr-12 text-sm outline-none transition focus:ring-2 disabled:cursor-not-allowed disabled:opacity-70 ${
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

                  <div>

                    <div className="flex flex-wrap items-center justify-between gap-3 text-sm">

                      <label className="flex cursor-pointer items-center gap-2 text-[#68786F]">

                        <input
                          type="checkbox"
                          checked={rememberMe}
                          onChange={(e) =>
                            setRememberMe(e.target.checked)
                          }
                          aria-describedby="remember-pending"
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

                    <p
                      id="remember-pending"
                      className="mt-2 text-xs text-[#87948B]"
                    >
                      {t.rememberPending}
                    </p>

                  </div>

                </fieldset>

                {/* Login Button */}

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

                        {t.signingIn}
                      </>
                    ) : (
                      <>
                        {t.login}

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
                      onClick={handleGoogleLogin}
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
                        ? t.googleSigningIn
                        : t.googleLogin}
                    </button>
                  </>
                )}

                {/* Login Result */}

                {message && (
                  <div
                    role={isError ? "alert" : "status"}
                    className={`rounded-xl border p-4 text-center text-sm ${
                      isError
                        ? "border-red-200 bg-red-50 text-red-700"
                        : "border-green-200 bg-green-50 text-green-800"
                    }`}
                  >

                    <div className="mb-3 flex justify-center">

                      {isError ? (
                        <AlertCircle size={26} />
                      ) : (
                        <CheckCircle2 size={32} />
                      )}

                    </div>

                    <p className="font-semibold">
                      {t[message]}
                    </p>

                    {message === "loginSuccess" && (
                      <>

                        <div className="mt-3 flex items-center justify-center gap-2">

                          <LoaderCircle
                            size={16}
                            className="animate-spin"
                          />

                          <p className="text-xs leading-relaxed">
                            {t.redirecting}
                          </p>

                        </div>

                        <a
                          href="/dashboard"
                          className="mt-4 inline-block text-sm font-semibold text-[#174D3B] hover:underline"
                        >
                          {t.continueToDashboard}
                        </a>

                      </>
                    )}

                  </div>
                )}

              </form>

              {/* Register Link */}

              {!completed && (
                <div className="mt-8 border-t border-[#DDE5DB] pt-7 text-center text-sm text-[#68786F]">

                  {t.noAccount}{" "}

                  <Link
                    href="/register"
                    className="font-bold text-[#174D3B] hover:underline"
                  >
                    {t.register}
                  </Link>

                </div>
              )}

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
