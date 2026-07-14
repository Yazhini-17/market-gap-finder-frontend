import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  MapPin, Eye, EyeOff, ArrowRight, ArrowLeft, ShieldCheck, AlertCircle,
  Loader2, Mail, Lock, User as UserIcon, CheckCircle2, KeyRound, Sun, Moon,
} from "lucide-react";
import * as api from "./api";

// ─── Shared copy / helpers ───────────────────────────────────────────────────

function isValidEmail(v: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());
}

const LOGIN_STATS = [
  { value: "51", label: "Pincodes Mapped" },
  { value: "8", label: "Districts Covered" },
  { value: "25+", label: "Opportunities Ranked" },
  { value: "8", label: "Business Categories" },
];

const FEATURES = [
  "Pincode-wise Market Gap Scoring",
  "Demand vs. Competition Analysis",
  "Interactive Opportunity Heat Maps",
  "Exportable District Reports",
];

type AuthMode = "login" | "register" | "forgot" | "reset";

const MODE_COPY: Record<AuthMode, { title: string; subtitle: string }> = {
  login: { title: "Sign in", subtitle: "Access your market intelligence dashboard." },
  register: { title: "Create an account", subtitle: "Start mapping market gaps across Tamil Nadu." },
  forgot: { title: "Reset your password", subtitle: "We'll help you get back into your account." },
  reset: { title: "Choose a new password", subtitle: "Enter the reset code and a new password." },
};

const inputCls =
  "w-full bg-background border border-border rounded-xl pl-10 pr-4 py-2.75 text-sm text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary/60 transition-all";

function Field({
  icon: Icon,
  children,
}: {
  icon: React.ComponentType<{ className?: string }>;
  children: React.ReactNode;
}) {
  return (
    <div className="relative">
      <Icon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
      {children}
    </div>
  );
}

function ErrorBanner({ message }: { message: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: "auto" }}
      exit={{ opacity: 0, height: 0 }}
      className="flex items-center gap-2 text-destructive text-xs bg-destructive/8 border border-destructive/20 rounded-lg px-3 py-2.5 overflow-hidden"
    >
      <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
      {message}
    </motion.div>
  );
}

function SubmitButton({ loading, label, icon: Icon = ArrowRight }: {
  loading: boolean;
  label: string;
  icon?: React.ComponentType<{ className?: string }>;
}) {
  return (
    <button
      type="submit"
      disabled={loading}
      className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-primary to-primary/80 text-primary-foreground rounded-xl px-4 py-2.75 text-sm font-semibold shadow-lg shadow-primary/20 hover:shadow-primary/30 hover:opacity-95 active:scale-[0.98] transition-all disabled:opacity-60 disabled:cursor-not-allowed mt-2"
    >
      {loading ? (
        <span className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
      ) : (
        <>{label} <Icon className="w-4 h-4" /></>
      )}
    </button>
  );
}

// ─── Left branding panel ─────────────────────────────────────────────────────

function BrandPanel() {
  return (
    <div className="hidden lg:flex lg:w-[54%] xl:w-[58%] flex-col relative overflow-hidden bg-background">
      <div
        className="absolute inset-0 opacity-[0.05] dark:opacity-[0.07]"
        style={{
          backgroundImage:
            "linear-gradient(var(--foreground) 1px, transparent 1px), linear-gradient(90deg, var(--foreground) 1px, transparent 1px)",
          backgroundSize: "40px 40px",
        }}
      />
      <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] rounded-full bg-primary/10 blur-[120px] pointer-events-none animate-pulse [animation-duration:8s]" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[400px] h-[400px] rounded-full bg-accent/10 blur-[100px] pointer-events-none animate-pulse [animation-duration:10s]" />

      <div className="relative flex flex-col h-full px-10 xl:px-14 py-12">
        <div className="flex items-center gap-3 mb-auto">
          <div className="w-9 h-9 rounded-xl bg-primary/15 border border-primary/25 flex items-center justify-center">
            <MapPin className="w-4.5 h-4.5 text-primary" />
          </div>
          <div>
            <div className="text-foreground text-sm font-semibold leading-tight">MarketGap</div>
            <div className="text-[9px] font-mono text-muted-foreground tracking-[0.25em] uppercase">Tamil Nadu</div>
          </div>
        </div>

        <div className="my-auto">
          <div className="text-[10px] font-mono text-primary/80 uppercase tracking-[0.3em] mb-4">
            Business Intelligence Platform
          </div>
          <h1 className="text-foreground font-['DM_Serif_Display'] text-4xl xl:text-5xl leading-[1.15] mb-5">
            Find where<br />
            demand meets<br />
            <span className="text-primary">opportunity.</span>
          </h1>
          <p className="text-muted-foreground text-sm leading-relaxed max-w-sm mb-10">
            Identify underserved business categories across Tamil Nadu pincodes using
            real density data, demand signals, and market gap scores.
          </p>

          <ul className="space-y-2.5 mb-12">
            {FEATURES.map(f => (
              <li key={f} className="flex items-center gap-2.5 text-foreground/80 text-sm">
                <span className="w-4 h-4 rounded-full bg-primary/15 border border-primary/30 flex items-center justify-center flex-shrink-0">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary block" />
                </span>
                {f}
              </li>
            ))}
          </ul>

          <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 xl:gap-4">
            {LOGIN_STATS.map(({ value, label }) => (
              <div key={label} className="border border-border rounded-xl p-3 bg-card hover:border-primary/40 transition-colors">
                <div className="text-foreground font-['DM_Serif_Display'] text-2xl leading-none mb-1">{value}</div>
                <div className="text-muted-foreground text-[10px] font-mono leading-tight">{label}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="text-muted-foreground text-[10px] font-mono mt-auto">
          © 2025 MarketGap · Data sourced from census & business directories
        </div>
      </div>
    </div>
  );
}

// ─── Segmented Login / Register switch ───────────────────────────────────────

function ModeSwitch({ mode, onChange }: { mode: "login" | "register"; onChange: (m: "login" | "register") => void }) {
  return (
    <div className="relative grid grid-cols-2 bg-card border border-border rounded-xl p-1 mb-7">
      <motion.div
        className="absolute inset-y-1 w-[calc(50%-4px)] bg-primary/15 border border-primary/30 rounded-lg"
        animate={{ x: mode === "login" ? 0 : "calc(100% + 8px)" }}
        transition={{ type: "spring", stiffness: 400, damping: 32 }}
      />
      <button
        type="button"
        onClick={() => onChange("login")}
        className={`relative z-10 text-sm font-medium py-2 rounded-lg transition-colors ${mode === "login" ? "text-primary" : "text-muted-foreground hover:text-foreground"}`}
      >
        Sign in
      </button>
      <button
        type="button"
        onClick={() => onChange("register")}
        className={`relative z-10 text-sm font-medium py-2 rounded-lg transition-colors ${mode === "register" ? "text-primary" : "text-muted-foreground hover:text-foreground"}`}
      >
        Register
      </button>
    </div>
  );
}

// ─── User / Admin access toggle ─────────────────────────────────────────────

type AccessType = "user" | "admin";

function AccessTypeToggle({ value, onChange }: { value: AccessType; onChange: (v: AccessType) => void }) {
  return (
    <div className="flex items-center gap-2 mb-5">
      <button
        type="button"
        onClick={() => onChange("user")}
        className={`flex-1 flex items-center justify-center gap-1.5 text-[11px] font-mono uppercase tracking-wider py-2.5 rounded-xl border transition-all ${
          value === "user"
            ? "bg-primary/12 border-primary/40 text-primary"
            : "bg-card border-border text-muted-foreground hover:text-foreground hover:border-primary/20"
        }`}
      >
        <UserIcon className="w-3.5 h-3.5" /> User Login
      </button>
      <button
        type="button"
        onClick={() => onChange("admin")}
        className={`flex-1 flex items-center justify-center gap-1.5 text-[11px] font-mono uppercase tracking-wider py-2.5 rounded-xl border transition-all ${
          value === "admin"
            ? "bg-red-500/12 border-red-500/40 text-red-400"
            : "bg-card border-border text-muted-foreground hover:text-foreground hover:border-red-500/20"
        }`}
      >
        <ShieldCheck className="w-3.5 h-3.5" /> Admin Panel
      </button>
    </div>
  );
}

// ─── Main AuthPage ────────────────────────────────────────────────────────────

export default function AuthPage({
  onLogin,
  isDark,
  onToggleTheme,
}: {
  onLogin: () => void;
  isDark: boolean;
  onToggleTheme: () => void;
}) {
  const [mode, setMode] = useState<AuthMode>("login");
  const [accessType, setAccessType] = useState<AccessType>("user");

  // Shared fields
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [forgotSent, setForgotSent] = useState(false);
  const [resetDone, setResetDone] = useState(false);

  const firstFieldRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    firstFieldRef.current?.focus();
  }, [mode]);

  function resetTransientState() {
    setError("");
    setLoading(false);
  }

  function switchMode(next: AuthMode) {
    resetTransientState();
    setForgotSent(false);
    setResetDone(false);
    setPassword("");
    setConfirmPassword("");
    setMode(next);
  }

  function switchAccessType(next: AccessType) {
    setError("");
    setAccessType(next);
    if (next === "admin" && mode !== "login") {
      switchMode("login");
    }
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!email.trim()) return setError("Please enter your email address.");
    if (!isValidEmail(email)) return setError("Please enter a valid email address.");
    if (!password.trim()) return setError("Please enter your password.");
    if (password.length < 6) return setError("Password must be at least 6 characters.");

    setLoading(true);
    try {
      const res = await api.login(email.trim(), password);
      if (accessType === "admin" && !res.user.isAdmin) {
        api.clearToken();
        setError("This account doesn't have admin access.");
        return;
      }
      onLogin();
    } catch (err) {
      setError(err instanceof api.ApiError ? err.message : "Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!name.trim()) return setError("Please enter your name.");
    if (!email.trim()) return setError("Please enter your email address.");
    if (!isValidEmail(email)) return setError("Please enter a valid email address.");
    if (password.length < 6) return setError("Password must be at least 6 characters.");
    if (password !== confirmPassword) return setError("Passwords don't match.");

    setLoading(true);
    try {
      await api.signup(email.trim(), password, name.trim());
      onLogin();
    } catch (err) {
      setError(err instanceof api.ApiError ? err.message : "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleForgot(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!email.trim()) return setError("Please enter your email address.");
    if (!isValidEmail(email)) return setError("Please enter a valid email address.");

    setLoading(true);
    try {
      const res = await api.forgotPassword(email.trim());
      setForgotSent(true);
      // Demo-only: the backend returns the reset token directly since there's
      // no email provider wired up. Pre-fill it so the flow can be completed.
      if (res.resetToken) setResetToken(res.resetToken);
    } catch (err) {
      setError(err instanceof api.ApiError ? err.message : "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleReset(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!resetToken.trim()) return setError("Please enter your reset code.");
    if (password.length < 6) return setError("Password must be at least 6 characters.");
    if (password !== confirmPassword) return setError("Passwords don't match.");

    setLoading(true);
    try {
      await api.resetPassword(resetToken.trim(), password);
      setResetDone(true);
    } catch (err) {
      setError(err instanceof api.ApiError ? err.message : "Couldn't reset your password. The code may have expired.");
    } finally {
      setLoading(false);
    }
  }

  const { title, subtitle } = MODE_COPY[mode];
  const displayTitle = accessType === "admin" && mode === "login" ? "Admin Sign In" : title;
  const displaySubtitle =
    accessType === "admin" && mode === "login"
      ? "Restricted access for MarketGap administrators."
      : subtitle;

  return (
    <div className="flex min-h-screen bg-background overflow-hidden">
      <BrandPanel />

      {/* ── Right form panel ── */}
      <div className="flex-1 flex flex-col min-h-screen overflow-y-auto">
        <div className="flex justify-between items-center px-5 sm:px-8 pt-6">
          <div className="flex items-center gap-2.5 lg:hidden">
            <div className="w-8 h-8 rounded-lg bg-primary/15 border border-primary/25 flex items-center justify-center">
              <MapPin className="w-4 h-4 text-primary" />
            </div>
            <span className="text-foreground text-sm font-semibold">MarketGap</span>
          </div>

          <button
            type="button"
            onClick={onToggleTheme}
            className="ml-auto w-8 h-8 rounded-lg border border-border bg-card flex items-center justify-center text-muted-foreground hover:text-foreground hover:border-primary/30 transition-all flex-shrink-0"
            title={isDark ? "Switch to light mode" : "Switch to dark mode"}
          >
            {isDark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
          </button>
        </div>

        <div className="flex-1 flex items-center justify-center px-5 sm:px-8 py-8">
          <div className="w-full max-w-sm">
            {(mode === "login" || mode === "register") && (
              <AccessTypeToggle value={accessType} onChange={switchAccessType} />
            )}

            {accessType === "user" && (mode === "login" || mode === "register") && (
              <ModeSwitch mode={mode} onChange={switchMode} />
            )}

            {(mode === "forgot" || mode === "reset") && (
              <button
                type="button"
                onClick={() => switchMode("login")}
                className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors mb-6"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Back to sign in
              </button>
            )}

            <AnimatePresence mode="wait">
              <motion.div
                key={mode}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.18 }}
              >
                <h2 className="text-foreground text-2xl font-['DM_Serif_Display'] mb-1">{displayTitle}</h2>
                <p className="text-muted-foreground text-sm mb-4">{displaySubtitle}</p>

                {/* ── Sign in ── */}
                {mode === "login" && (
                  <form onSubmit={handleLogin} className="space-y-4" noValidate>
                    <div>
                      <label className="block text-xs font-mono text-muted-foreground uppercase tracking-wider mb-1.5">
                        Email address
                      </label>
                      <Field icon={Mail}>
                        <input
                          ref={firstFieldRef}
                          type="email"
                          value={email}
                          onChange={e => { setEmail(e.target.value); setError(""); }}
                          placeholder="you@example.com"
                          className={inputCls}
                          autoComplete="email"
                        />
                      </Field>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="block text-xs font-mono text-muted-foreground uppercase tracking-wider">
                          Password
                        </label>
                        <button
                          type="button"
                          onClick={() => switchMode("forgot")}
                          className="text-xs font-medium text-primary hover:opacity-80 transition-opacity"
                        >
                          Forgot password?
                        </button>
                      </div>
                      <Field icon={Lock}>
                        <input
                          type={showPass ? "text" : "password"}
                          value={password}
                          onChange={e => { setPassword(e.target.value); setError(""); }}
                          placeholder="••••••••"
                          className={`${inputCls} pr-10`}
                          autoComplete="current-password"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPass(v => !v)}
                          className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                          tabIndex={-1}
                        >
                          {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </Field>
                    </div>

                    <AnimatePresence>{error && <ErrorBanner message={error} />}</AnimatePresence>

                    <SubmitButton loading={loading} label="Sign in" />
                  </form>
                )}

                {/* ── Register ── */}
                {mode === "register" && (
                  <form onSubmit={handleRegister} className="space-y-4" noValidate>
                    <div>
                      <label className="block text-xs font-mono text-muted-foreground uppercase tracking-wider mb-1.5">
                        Full name
                      </label>
                      <Field icon={UserIcon}>
                        <input
                          ref={firstFieldRef}
                          type="text"
                          value={name}
                          onChange={e => { setName(e.target.value); setError(""); }}
                          placeholder="Your name"
                          className={inputCls}
                          autoComplete="name"
                        />
                      </Field>
                    </div>

                    <div>
                      <label className="block text-xs font-mono text-muted-foreground uppercase tracking-wider mb-1.5">
                        Email address
                      </label>
                      <Field icon={Mail}>
                        <input
                          type="email"
                          value={email}
                          onChange={e => { setEmail(e.target.value); setError(""); }}
                          placeholder="you@example.com"
                          className={inputCls}
                          autoComplete="email"
                        />
                      </Field>
                    </div>

                    <div>
                      <label className="block text-xs font-mono text-muted-foreground uppercase tracking-wider mb-1.5">
                        Password
                      </label>
                      <Field icon={Lock}>
                        <input
                          type={showPass ? "text" : "password"}
                          value={password}
                          onChange={e => { setPassword(e.target.value); setError(""); }}
                          placeholder="At least 6 characters"
                          className={`${inputCls} pr-10`}
                          autoComplete="new-password"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPass(v => !v)}
                          className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                          tabIndex={-1}
                        >
                          {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </Field>
                    </div>

                    <div>
                      <label className="block text-xs font-mono text-muted-foreground uppercase tracking-wider mb-1.5">
                        Confirm password
                      </label>
                      <Field icon={Lock}>
                        <input
                          type={showConfirmPass ? "text" : "password"}
                          value={confirmPassword}
                          onChange={e => { setConfirmPassword(e.target.value); setError(""); }}
                          placeholder="Re-enter your password"
                          className={`${inputCls} pr-10`}
                          autoComplete="new-password"
                        />
                        <button
                          type="button"
                          onClick={() => setShowConfirmPass(v => !v)}
                          className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                          tabIndex={-1}
                        >
                          {showConfirmPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </Field>
                    </div>

                    <AnimatePresence>{error && <ErrorBanner message={error} />}</AnimatePresence>

                    <SubmitButton loading={loading} label="Create account" />
                  </form>
                )}

                {/* ── Forgot password ── */}
                {mode === "forgot" && !forgotSent && (
                  <form onSubmit={handleForgot} className="space-y-4" noValidate>
                    <div>
                      <label className="block text-xs font-mono text-muted-foreground uppercase tracking-wider mb-1.5">
                        Email address
                      </label>
                      <Field icon={Mail}>
                        <input
                          ref={firstFieldRef}
                          type="email"
                          value={email}
                          onChange={e => { setEmail(e.target.value); setError(""); }}
                          placeholder="you@example.com"
                          className={inputCls}
                          autoComplete="email"
                        />
                      </Field>
                    </div>

                    <p className="text-xs text-muted-foreground leading-relaxed">
                      Enter the email on your account and we'll send you a link to reset your password.
                    </p>

                    <AnimatePresence>{error && <ErrorBanner message={error} />}</AnimatePresence>

                    <SubmitButton loading={loading} label="Send reset link" icon={KeyRound} />
                  </form>
                )}

                {mode === "forgot" && forgotSent && (
                  <div>
                    <div className="flex items-center gap-2 text-sm text-foreground bg-primary/8 border border-primary/20 rounded-xl px-4 py-3 mb-4">
                      <CheckCircle2 className="w-4 h-4 text-primary flex-shrink-0" />
                      If an account exists for <span className="font-medium">{email}</span>, a reset link is on its way.
                    </div>
                    {resetToken && (
                      <div className="border border-border rounded-xl p-4 bg-card mb-4">
                        <div className="flex items-center gap-2 mb-2">
                          <ShieldCheck className="w-3.5 h-3.5 text-primary flex-shrink-0" />
                          <span className="text-xs font-mono text-muted-foreground uppercase tracking-wider">
                            Demo mode — no email provider configured
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground mb-3 leading-relaxed">
                          Since this is a demo, here's the reset code that would normally be emailed to you.
                        </p>
                        <div className="text-[11px] font-mono text-foreground bg-background border border-border rounded-lg px-3 py-2 break-all mb-3">
                          {resetToken}
                        </div>
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={() => switchMode("reset")}
                      className="w-full flex items-center justify-center gap-2 bg-primary text-primary-foreground rounded-xl px-4 py-2.75 text-sm font-semibold hover:opacity-90 active:scale-[0.98] transition-all"
                    >
                      Enter reset code <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                )}

                {/* ── Reset password ── */}
                {mode === "reset" && !resetDone && (
                  <form onSubmit={handleReset} className="space-y-4" noValidate>
                    <div>
                      <label className="block text-xs font-mono text-muted-foreground uppercase tracking-wider mb-1.5">
                        Reset code
                      </label>
                      <Field icon={KeyRound}>
                        <input
                          ref={firstFieldRef}
                          type="text"
                          value={resetToken}
                          onChange={e => { setResetToken(e.target.value); setError(""); }}
                          placeholder="Paste your reset code"
                          className={`${inputCls} font-mono text-xs`}
                        />
                      </Field>
                    </div>

                    <div>
                      <label className="block text-xs font-mono text-muted-foreground uppercase tracking-wider mb-1.5">
                        New password
                      </label>
                      <Field icon={Lock}>
                        <input
                          type={showPass ? "text" : "password"}
                          value={password}
                          onChange={e => { setPassword(e.target.value); setError(""); }}
                          placeholder="At least 6 characters"
                          className={`${inputCls} pr-10`}
                          autoComplete="new-password"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPass(v => !v)}
                          className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                          tabIndex={-1}
                        >
                          {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </Field>
                    </div>

                    <div>
                      <label className="block text-xs font-mono text-muted-foreground uppercase tracking-wider mb-1.5">
                        Confirm new password
                      </label>
                      <Field icon={Lock}>
                        <input
                          type={showConfirmPass ? "text" : "password"}
                          value={confirmPassword}
                          onChange={e => { setConfirmPassword(e.target.value); setError(""); }}
                          placeholder="Re-enter your new password"
                          className={`${inputCls} pr-10`}
                          autoComplete="new-password"
                        />
                        <button
                          type="button"
                          onClick={() => setShowConfirmPass(v => !v)}
                          className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                          tabIndex={-1}
                        >
                          {showConfirmPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </Field>
                    </div>

                    <AnimatePresence>{error && <ErrorBanner message={error} />}</AnimatePresence>

                    <SubmitButton loading={loading} label="Reset password" icon={ShieldCheck} />
                  </form>
                )}

                {mode === "reset" && resetDone && (
                  <div>
                    <div className="flex items-center gap-2 text-sm text-foreground bg-primary/8 border border-primary/20 rounded-xl px-4 py-3 mb-5">
                      <CheckCircle2 className="w-4 h-4 text-primary flex-shrink-0" />
                      Your password has been reset successfully.
                    </div>
                    <button
                      type="button"
                      onClick={() => switchMode("login")}
                      className="w-full flex items-center justify-center gap-2 bg-primary text-primary-foreground rounded-xl px-4 py-2.75 text-sm font-semibold hover:opacity-90 active:scale-[0.98] transition-all"
                    >
                      Continue to sign in <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>

            {mode === "login" && accessType === "user" && (
              <p className="mt-6 text-center text-xs text-muted-foreground">
                New here?{" "}
                <button
                  type="button"
                  onClick={() => switchMode("register")}
                  className="text-primary font-medium hover:opacity-80"
                >
                  Create an account
                </button>
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
