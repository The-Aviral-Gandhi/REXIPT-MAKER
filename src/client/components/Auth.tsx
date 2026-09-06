import React, { useState, useEffect } from "react";
import {
  Eye, EyeOff, Shield, ArrowRight, Check, ChevronLeft,
  Receipt, Sparkles, TrendingUp, CreditCard, AlertCircle,
  Loader2, RotateCcw, Mail, Lock, User, Building2,
  BarChart3, Clock
} from "lucide-react";
import {
  loginWithEmail, signupWithEmail, loginWithGoogle, resetPassword,
  isFirebaseConfigured, User as FirebaseUser
} from "../lib/firebase";

interface AuthProps {
  onSuccess: (user: FirebaseUser) => void;
  dark: boolean;
}

const PREVIEW_SLIDES = [
  { type: "kpi", label: "Revenue this month", value: "₹2,48,500", trend: "↑ 18.4% vs last month", trendUp: true, icon: TrendingUp, color: "#4338CA" },
  { type: "kpi", label: "Outstanding", value: "₹82,400", trend: "Across 3 invoices", trendUp: false, icon: Clock, color: "#D97706" },
  { type: "ai", label: "AI Insight", value: "3 invoices are approaching their due date. Revenue is up 18.4% this month.", icon: Sparkles, color: "#7C3AED" },
  { type: "payment", label: "Payment received", value: "₹1,28,000", trend: "Nova Technologies · INV-1044", trendUp: true, icon: CreditCard, color: "#059669" },
];

function MiniDashboardPreview() {
  const [slide, setSlide] = useState(0);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const interval = setInterval(() => {
      setVisible(false);
      setTimeout(() => { setSlide((s) => (s + 1) % PREVIEW_SLIDES.length); setVisible(true); }, 350);
    }, 3200);
    return () => clearInterval(interval);
  }, []);

  const current = PREVIEW_SLIDES[slide];

  return (
    <div className="w-full max-w-sm mx-auto mt-8 space-y-3">
      <div className="grid grid-cols-2 gap-3">
        {[{ label: "Active projects", value: "5", icon: BarChart3 }, { label: "Clients", value: "24", icon: Building2 }].map((item) => (
          <div key={item.label} className="bg-white/10 backdrop-blur-sm border border-white/15 rounded-xl p-4">
            <item.icon size={14} className="text-white/60 mb-2" />
            <p className="text-white font-display font-bold text-xl leading-none">{item.value}</p>
            <p className="text-white/50 text-xs mt-1">{item.label}</p>
          </div>
        ))}
      </div>
      <div className="bg-white/10 backdrop-blur-sm border border-white/15 rounded-xl p-4 transition-all duration-300" style={{ opacity: visible ? 1 : 0, transform: visible ? "translateY(0)" : "translateY(6px)" }}>
        <div className="flex items-start gap-3">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0" style={{ backgroundColor: current.color + "33" }}>
            <current.icon size={15} style={{ color: current.color === "#4338CA" ? "#818CF8" : current.color === "#7C3AED" ? "#A78BFA" : current.color === "#059669" ? "#34D399" : "#FBBF24" }} />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-white/50 text-xs mb-0.5">{current.label}</p>
            {current.type === "ai" ? (
              <p className="text-white text-sm leading-snug">{current.value}</p>
            ) : (
              <>
                <p className="text-white font-display font-bold text-xl leading-none">{current.value}</p>
                {"trend" in current && current.trend && (
                  <p className={`text-xs mt-1 ${(current as any).trendUp ? "text-emerald-400" : "text-amber-400"}`}>{current.trend}</p>
                )}
              </>
            )}
          </div>
        </div>
        <div className="flex gap-1 mt-3 justify-end">
          {PREVIEW_SLIDES.map((_, i) => (
            <div key={i} className={`h-1 rounded-full transition-all duration-300 ${i === slide ? "w-4 bg-white/70" : "w-1 bg-white/20"}`} />
          ))}
        </div>
      </div>
      <div className="bg-white/10 backdrop-blur-sm border border-white/15 rounded-xl p-4">
        <p className="text-white/50 text-xs mb-3">Revenue — last 6 months</p>
        <div className="flex items-end gap-1.5 h-10">
          {[58, 72, 63, 82, 100, 79].map((h, i) => (
            <div key={i} className="flex-1 rounded-sm" style={{ height: `${h}%`, backgroundColor: i === 4 ? "#818CF8" : "rgba(255,255,255,0.2)" }} />
          ))}
        </div>
        <div className="flex justify-between mt-1.5">
          {["Apr", "May", "Jun", "Jul", "Aug", "Sep"].map((m) => (
            <p key={m} className="text-white/30 text-[9px]">{m}</p>
          ))}
        </div>
      </div>
    </div>
  );
}

function BrandPanel() {
  return (
    <div className="hidden lg:flex flex-col px-10 py-12 h-full overflow-y-auto" style={{ background: "linear-gradient(160deg, #1e1b4b 0%, #312e81 45%, #1e1b4b 100%)" }}>
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center">
          <Receipt size={18} className="text-white" />
        </div>
        <div className="leading-none">
          <p className="font-display font-bold text-white text-sm">REXIPT</p>
          <p className="font-display font-bold text-indigo-300 text-sm">MAKER</p>
        </div>
      </div>
      <div className="mt-12">
        <h1 className="font-display font-bold text-white text-3xl leading-tight">From first quote<br />to final payment.</h1>
        <p className="text-indigo-200/70 text-sm mt-3 leading-relaxed max-w-xs">Manage clients, quotations, invoices, projects and payments from one intelligent workspace.</p>
      </div>
      <MiniDashboardPreview />
      <div className="mt-auto pt-10">
        <div className="flex flex-wrap gap-4">
          {["Freelancers", "Agencies", "Consultants", "Small businesses"].map((t) => (
            <span key={t} className="flex items-center gap-1.5 text-xs text-indigo-200/60">
              <Check size={11} className="text-indigo-400" />{t}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

function FieldError({ msg }: { msg: string }) {
  return <p className="flex items-center gap-1.5 text-xs text-red-500 mt-1.5"><AlertCircle size={12} />{msg}</p>;
}

function Divider({ label }: { label: string }) {
  return (
    <div className="flex items-center gap-3 my-5">
      <div className="flex-1 h-px bg-gray-200 dark:bg-gray-700" />
      <span className="text-xs text-gray-400">{label}</span>
      <div className="flex-1 h-px bg-gray-200 dark:bg-gray-700" />
    </div>
  );
}

function GoogleButton({ onClick, loading }: { onClick: () => void; loading: boolean }) {
  return (
    <button onClick={onClick} disabled={loading} className="w-full flex items-center justify-center gap-3 px-4 py-2.5 border border-gray-200 dark:border-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50 dark:hover:bg-gray-800 transition-all active:scale-[0.99] disabled:opacity-60 bg-white dark:bg-gray-900">
      {loading ? <Loader2 size={16} className="animate-spin text-gray-400" /> : (
        <svg width="16" height="16" viewBox="0 0 24 24">
          <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
          <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
          <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05" />
          <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
        </svg>
      )}
      {loading ? "Connecting to Google..." : "Continue with Google"}
    </button>
  );
}

function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-full bg-gray-50 dark:bg-gray-950">
      <div className="w-[46%] flex-shrink-0"><BrandPanel /></div>
      <div className="flex-1 flex flex-col overflow-y-auto">{children}</div>
    </div>
  );
}

type AuthView = "login" | "signup" | "forgot" | "forgot-sent";

export default function Auth({ onSuccess }: AuthProps) {
  const [view, setView] = useState<AuthView>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [business, setBusiness] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [globalError, setGlobalError] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const configured = isFirebaseConfigured();

  function validateEmail(v: string) {
    if (!v) return "Email is required.";
    if (!/\S+@\S+\.\S+/.test(v)) return "Please enter a valid email address.";
    return "";
  }

  async function handleLogin() {
    const eErr = validateEmail(email);
    const pErr = !password ? "Password is required." : "";
    setErrors({ email: eErr, password: pErr });
    setGlobalError("");
    if (eErr || pErr) return;

    setLoading(true);
    try {
      if (!configured) {
        // Demo mode - bypass auth
        await new Promise(r => setTimeout(r, 800));
        setSuccess(true);
        setTimeout(() => onSuccess({ uid: "demo-user", email, displayName: name || email.split("@")[0], getIdToken: async () => "demo-token" } as any), 700);
        return;
      }
      const user = await loginWithEmail(email, password);
      setSuccess(true);
      setTimeout(() => onSuccess(user), 700);
    } catch (err: any) {
      setGlobalError(getFirebaseErrorMessage(err?.code));
    } finally {
      setLoading(false);
    }
  }

  async function handleSignup() {
    const e: Record<string, string> = {};
    if (!name.trim()) e.name = "Full name is required.";
    if (!email || !/\S+@\S+\.\S+/.test(email)) e.email = "Please enter a valid email.";
    if (!password || password.length < 8) e.password = "Password must be at least 8 characters.";
    setErrors(e);
    setGlobalError("");
    if (Object.keys(e).length) return;

    setLoading(true);
    try {
      if (!configured) {
        await new Promise(r => setTimeout(r, 1000));
        setSuccess(true);
        setTimeout(() => onSuccess({ uid: "demo-user", email, displayName: name, getIdToken: async () => "demo-token" } as any), 700);
        return;
      }
      const user = await signupWithEmail(email, password, name.trim());
      setSuccess(true);
      setTimeout(() => onSuccess(user), 700);
    } catch (err: any) {
      setGlobalError(getFirebaseErrorMessage(err?.code));
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogle() {
    setGoogleLoading(true);
    setGlobalError("");
    try {
      if (!configured) {
        await new Promise(r => setTimeout(r, 1000));
        onSuccess({ uid: "demo-user", email: "demo@rexipt.com", displayName: "Demo User", getIdToken: async () => "demo-token" } as any);
        return;
      }
      const user = await loginWithGoogle();
      onSuccess(user);
    } catch (err: any) {
      setGlobalError(getFirebaseErrorMessage(err?.code));
    } finally {
      setGoogleLoading(false);
    }
  }

  async function handleForgot() {
    if (!email || !/\S+@\S+\.\S+/.test(email)) {
      setErrors({ email: "Please enter a valid email address." });
      return;
    }
    setLoading(true);
    try {
      if (configured) await resetPassword(email);
      else await new Promise(r => setTimeout(r, 1000));
      setView("forgot-sent");
    } catch (err: any) {
      setGlobalError("Failed to send reset email. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  const inputClass = (err?: string) =>
    `w-full px-3 py-2.5 bg-gray-50 dark:bg-gray-800 border rounded-lg text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 transition-all ${
      err ? "border-red-400 focus:ring-red-200" : "border-gray-200 dark:border-gray-700 focus:ring-indigo-200 focus:border-indigo-500"
    }`;

  if (view === "forgot-sent") {
    return (
      <AuthLayout>
        <div className="flex-1 flex items-center justify-center px-8 py-12">
          <div className="w-full max-w-sm text-center animate-fade-in">
            <div className="w-14 h-14 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-6">
              <Check size={24} className="text-green-600" />
            </div>
            <h2 className="font-display font-bold text-2xl">Check your inbox</h2>
            <p className="text-gray-500 text-sm mt-2 leading-relaxed">If an account exists for that email, you'll receive password reset instructions shortly.</p>
            <button onClick={() => setView("login")} className="mt-6 w-full py-2.5 text-sm text-indigo-600 font-medium hover:underline">Back to sign in</button>
          </div>
        </div>
      </AuthLayout>
    );
  }

  if (view === "forgot") {
    return (
      <AuthLayout>
        <div className="flex-1 flex items-center justify-center px-8 py-12">
          <div className="w-full max-w-sm animate-fade-in">
            <button onClick={() => setView("login")} className="flex items-center gap-1.5 text-sm text-gray-400 hover:text-gray-700 transition-colors mb-8">
              <ChevronLeft size={15} />Back to sign in
            </button>
            <div className="w-12 h-12 rounded-xl bg-indigo-100 flex items-center justify-center mb-5">
              <Lock size={20} className="text-indigo-600" />
            </div>
            <h2 className="font-display font-bold text-2xl">Forgot your password?</h2>
            <p className="text-gray-500 text-sm mt-1 leading-relaxed">Enter your email and we'll help you get back in.</p>
            <div className="mt-7 space-y-4">
              <div>
                <label className="text-sm font-medium block mb-1.5">Email address</label>
                <div className="relative">
                  <Mail size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                  <input type="email" className={`pl-9 ${inputClass(errors.email)}`} placeholder="you@company.com" value={email} onChange={(e) => { setEmail(e.target.value); setErrors({}); }} />
                </div>
                {errors.email && <FieldError msg={errors.email} />}
              </div>
              <button onClick={handleForgot} disabled={loading} className="w-full flex items-center justify-center gap-2 py-2.5 bg-indigo-600 text-white rounded-lg text-sm font-semibold hover:bg-indigo-700 transition-all disabled:opacity-70">
                {loading && <Loader2 size={15} className="animate-spin" />}
                {loading ? "Sending..." : "Send reset link"}
              </button>
            </div>
          </div>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout>
      <div className="flex-1 flex items-center justify-center px-8 py-10">
        <div className="w-full max-w-sm animate-fade-in">
          {/* Mobile logo */}
          <div className="flex items-center gap-2.5 lg:hidden mb-8">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center">
              <Receipt size={16} className="text-white" />
            </div>
            <div className="leading-none">
              <p className="font-display font-bold text-sm">REXIPT</p>
              <p className="font-display font-bold text-sm text-indigo-600">MAKER</p>
            </div>
          </div>

          <div className="mb-7">
            <h2 className="font-display font-bold text-2xl">
              {view === "login" ? "Welcome back" : "Create your workspace"}
            </h2>
            <p className="text-gray-500 text-sm mt-1">
              {view === "login"
                ? "Sign in to your REXIPT MAKER workspace"
                : "Start managing your business smarter with REXIPT MAKER."}
            </p>
          </div>

          {!configured && (
            <div className="mb-4 p-3 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-800">
              <strong>Demo mode:</strong> Firebase not configured. You can explore the app, but data won't persist. Add Firebase credentials in <code>.dev.vars</code> for real auth.
            </div>
          )}

          <GoogleButton onClick={handleGoogle} loading={googleLoading} />
          <Divider label="or continue with email" />

          {globalError && (
            <div className="flex items-center gap-2 text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2.5 mb-4">
              <AlertCircle size={14} className="flex-shrink-0" />
              {globalError}
            </div>
          )}

          <div className="space-y-4">
            {view === "signup" && (
              <div>
                <label className="text-sm font-medium block mb-1.5">Full name</label>
                <div className="relative">
                  <User size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                  <input type="text" autoComplete="name" className={`pl-9 ${inputClass(errors.name)}`} placeholder="Your name" value={name} onChange={(e) => { setName(e.target.value); setErrors(p => ({ ...p, name: "" })); }} />
                </div>
                {errors.name && <FieldError msg={errors.name} />}
              </div>
            )}

            <div>
              <label className="text-sm font-medium block mb-1.5">Email address</label>
              <div className="relative">
                <Mail size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                <input type="email" autoComplete="email" className={`pl-9 ${inputClass(errors.email)}`} placeholder="you@company.com" value={email} onChange={(e) => { setEmail(e.target.value); setErrors(p => ({ ...p, email: "" })); setGlobalError(""); }} />
              </div>
              {errors.email && <FieldError msg={errors.email} />}
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-sm font-medium">Password</label>
                {view === "login" && (
                  <button onClick={() => setView("forgot")} className="text-xs text-indigo-600 hover:underline">Forgot password?</button>
                )}
              </div>
              <div className="relative">
                <Lock size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                <input type={showPass ? "text" : "password"} autoComplete={view === "signup" ? "new-password" : "current-password"} className={`pl-9 pr-10 ${inputClass(errors.password)}`} placeholder={view === "signup" ? "Min. 8 characters" : "Enter your password"} value={password} onChange={(e) => { setPassword(e.target.value); setErrors(p => ({ ...p, password: "" })); setGlobalError(""); }} />
                <button type="button" onClick={() => setShowPass(v => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                  {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
              {errors.password && <FieldError msg={errors.password} />}
            </div>

            <button
              onClick={view === "login" ? handleLogin : handleSignup}
              disabled={loading || success}
              className={`w-full flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-semibold transition-all active:scale-[0.99] disabled:opacity-70 ${success ? "bg-green-600 text-white" : "bg-indigo-600 text-white hover:bg-indigo-700"}`}
            >
              {loading && <Loader2 size={15} className="animate-spin" />}
              {success && <Check size={15} />}
              {success ? (view === "login" ? "Signed in!" : "Workspace created!") :
               loading ? (view === "login" ? "Signing you in..." : "Creating workspace...") :
               view === "login" ? "Sign in" : "Create workspace"}
            </button>
          </div>

          <p className="text-center text-sm text-gray-500 mt-5">
            {view === "login" ? (
              <>Don't have an account?{" "}<button onClick={() => { setView("signup"); setErrors({}); setGlobalError(""); }} className="text-indigo-600 font-medium hover:underline">Create your free workspace →</button></>
            ) : (
              <>Already have an account?{" "}<button onClick={() => { setView("login"); setErrors({}); setGlobalError(""); }} className="text-indigo-600 font-medium hover:underline">Sign in</button></>
            )}
          </p>

          <div className="flex items-center justify-center gap-2 text-xs text-gray-400 mt-6">
            <Shield size={12} />
            <span>Your workspace is encrypted and protected</span>
          </div>
        </div>
      </div>

      <footer className="px-8 py-4 border-t border-gray-100 dark:border-gray-800">
        <div className="flex items-center justify-center gap-4 flex-wrap">
          {["Privacy", "Terms", "Help", "Contact"].map((l) => (
            <button key={l} className="text-xs text-gray-400 hover:text-gray-600 transition-colors">{l}</button>
          ))}
          <span className="text-xs text-gray-300">© 2026 REXIPT MAKER</span>
        </div>
      </footer>
    </AuthLayout>
  );
}

function getFirebaseErrorMessage(code?: string): string {
  switch (code) {
    case "auth/user-not-found":
    case "auth/wrong-password":
    case "auth/invalid-credential":
      return "The email or password doesn't match. Please try again.";
    case "auth/email-already-in-use":
      return "An account with this email already exists.";
    case "auth/weak-password":
      return "Password must be at least 6 characters.";
    case "auth/invalid-email":
      return "Please enter a valid email address.";
    case "auth/too-many-requests":
      return "Too many attempts. Please try again later.";
    case "auth/popup-closed-by-user":
      return "Google sign-in was cancelled.";
    default:
      return "Something went wrong. Please try again.";
  }
}
