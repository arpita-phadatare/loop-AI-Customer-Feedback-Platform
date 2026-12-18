
"use client";

import { signIn } from "next-auth/react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  MessageSquare,
  Sparkles,
  ShieldCheck,
  ArrowRight,
  BrainCircuit,
  ChartNoAxesCombined,
  Activity,
  CheckCircle2,
} from "lucide-react";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleLogin() {
    if (!email || !password) {
      setError("Please enter your email and password.");
      return;
    }

    setError("");
    setLoading(true);

    try {
      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      console.log("LOGIN RESULT:", result);

      if (result?.error) {
        setError("Invalid email or password.");
        setLoading(false);
        return;
      }

      await router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Something went wrong. Please try again.");
      setLoading(false);
    }
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#080E1B] text-white">
      {/* BACKGROUND */}
      <div className="pointer-events-none absolute -left-40 -top-32 h-[500px] w-[500px] rounded-full bg-blue-600/[0.10] blur-[140px]" />
      <div className="pointer-events-none absolute -bottom-40 right-0 h-[500px] w-[500px] rounded-full bg-violet-600/[0.10] blur-[140px]" />
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[600px] w-[600px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-blue-500/[0.025] blur-[120px]" />

      <div className="relative flex min-h-screen">

        {/* BRANDING PANEL */}
        <section className="relative hidden w-1/2 flex-col justify-between overflow-hidden border-r border-white/[0.07] bg-[#0B1324] p-10 lg:flex xl:p-14">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_15%_20%,rgba(59,130,246,0.13),transparent_55%)]" />

          <div className="pointer-events-none absolute inset-0 opacity-[0.12] [background-image:linear-gradient(rgba(148,163,184,0.15)_1px,transparent_1px),linear-gradient(90deg,rgba(148,163,184,0.15)_1px,transparent_1px)] [background-size:48px_48px]" />

          {/* BRAND */}
          <div className="relative z-10">
            <Link href="/" className="inline-flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-blue-400/20 bg-blue-500/15 shadow-lg shadow-blue-500/10">
                <MessageSquare className="h-6 w-6 text-blue-400" />
              </div>

              <div>
                <span className="text-2xl font-bold tracking-tight">
                  LOOP
                </span>
                <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-slate-500">
                  Customer Intelligence
                </p>
              </div>

              <span className="ml-2 rounded-md border border-blue-400/20 bg-blue-400/10 px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-blue-300">
                AI Platform
              </span>
            </Link>
          </div>

          {/* HERO */}
          <div className="relative z-10 my-12 max-w-xl">
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-blue-400/20 bg-blue-400/[0.08] px-4 py-2 text-xs font-medium text-blue-300">
              <Sparkles className="h-4 w-4" />
              AI-powered customer intelligence
            </div>

            <h1 className="text-4xl font-bold leading-[1.18] tracking-tight xl:text-5xl">
              Understand your customers.
              <span className="mt-2 block bg-gradient-to-r from-blue-400 via-indigo-400 to-violet-400 bg-clip-text text-transparent">
                Make smarter decisions.
              </span>
            </h1>

            <p className="mt-6 max-w-lg text-sm leading-8 text-slate-400 xl:text-base">
              Bring customer feedback into one workspace. Discover
              sentiment, identify recurring themes, and turn customer
              voices into meaningful business actions.
            </p>

            {/* FEATURE CARDS */}
            <div className="mt-12 grid grid-cols-2 gap-4">
              <div className="rounded-2xl border border-white/[0.07] bg-white/[0.035] p-5 transition hover:border-blue-400/20 hover:bg-white/[0.05]">
                <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl border border-blue-400/10 bg-blue-500/10">
                  <BrainCircuit className="h-5 w-5 text-blue-400" />
                </div>

                <h3 className="text-sm font-semibold text-white">
                  AI Intelligence
                </h3>

                <p className="mt-2 text-xs leading-5 text-slate-500">
                  Understand sentiment, themes and customer needs.
                </p>
              </div>

              <div className="rounded-2xl border border-white/[0.07] bg-white/[0.035] p-5 transition hover:border-violet-400/20 hover:bg-white/[0.05]">
                <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl border border-violet-400/10 bg-violet-500/10">
                  <ChartNoAxesCombined className="h-5 w-5 text-violet-400" />
                </div>

                <h3 className="text-sm font-semibold text-white">
                  Clear Insights
                </h3>

                <p className="mt-2 text-xs leading-5 text-slate-500">
                  Discover trends and prioritize improvements.
                </p>
              </div>
            </div>

            {/* PLATFORM HIGHLIGHT */}
            <div className="mt-5 flex items-center gap-4 rounded-2xl border border-white/[0.07] bg-[#111b30]/80 p-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400">
                <Activity size={19} />
              </div>

              <div>
                <p className="text-sm font-semibold text-slate-200">
                  Customer feedback intelligence
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  From customer voice to actionable insights.
                </p>
              </div>

              <div className="ml-auto">
                <CheckCircle2 className="h-5 w-5 text-emerald-400" />
              </div>
            </div>
          </div>

          {/* FOOTER */}
          <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600">
            <span>© 2026 LOOP. All rights reserved.</span>

            <span className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4" />
              Secure workspace access
            </span>
          </div>
        </section>

        {/* LOGIN PANEL */}
        <section className="flex w-full items-center justify-center px-5 py-10 sm:px-8 lg:w-1/2">
          <div className="w-full max-w-[430px]">

            {/* MOBILE BRAND */}
            <div className="mb-12 flex items-center justify-center gap-3 lg:hidden">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-blue-400/20 bg-blue-500/15">
                <MessageSquare className="h-5 w-5 text-blue-400" />
              </div>

              <div>
                <span className="text-xl font-bold tracking-tight">
                  LOOP
                </span>
                <p className="text-[9px] uppercase tracking-[0.18em] text-slate-500">
                  Customer Intelligence
                </p>
              </div>

              <span className="rounded-md border border-blue-400/20 bg-blue-400/10 px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-blue-300">
                AI Platform
              </span>
            </div>

            {/* FORM HEADING */}
            <div className="mb-9">
              <div className="mb-4 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-blue-400">
                <span className="h-1.5 w-1.5 rounded-full bg-blue-400" />
                Welcome back
              </div>

              <h2 className="text-3xl font-bold tracking-tight sm:text-[38px]">
                Sign in to LOOP
              </h2>

              <p className="mt-3 text-sm leading-7 text-slate-400">
                Access your workspace and continue exploring
                customer intelligence.
              </p>
            </div>

            {/* ERROR */}
            {error && (
              <div
                role="alert"
                className="mb-6 flex items-start gap-3 rounded-xl border border-red-500/20 bg-red-500/[0.08] px-4 py-3 text-sm text-red-300"
              >
                <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-red-400" />
                <span>{error}</span>
              </div>
            )}

            {/* FORM */}
            <div className="space-y-5">

              {/* EMAIL */}
              <div>
                <label
                  htmlFor="email"
                  className="mb-2.5 block text-sm font-medium text-slate-300"
                >
                  Email address
                </label>

                <div className="group relative">
                  <Mail className="pointer-events-none absolute left-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-slate-500 transition group-focus-within:text-blue-400" />

                  <input
                    id="email"
                    type="email"
                    placeholder="you@company.com"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={loading}
                    className="h-14 w-full rounded-xl border border-white/[0.09] bg-[#101A2D] pl-12 pr-4 text-sm text-white outline-none transition placeholder:text-slate-600 hover:border-white/20 focus:border-blue-500/60 focus:bg-[#121F35] focus:ring-4 focus:ring-blue-500/10 disabled:cursor-not-allowed disabled:opacity-60"
                  />
                </div>
              </div>

              {/* PASSWORD */}
              <div>
                <label
                  htmlFor="password"
                  className="mb-2.5 block text-sm font-medium text-slate-300"
                >
                  Password
                </label>

                <div className="group relative">
                  <LockKeyhole className="pointer-events-none absolute left-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-slate-500 transition group-focus-within:text-blue-400" />

                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={loading}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        handleLogin();
                      }
                    }}
                    className="h-14 w-full rounded-xl border border-white/[0.09] bg-[#101A2D] pl-12 pr-12 text-sm text-white outline-none transition placeholder:text-slate-600 hover:border-white/20 focus:border-blue-500/60 focus:bg-[#121F35] focus:ring-4 focus:ring-blue-500/10 disabled:cursor-not-allowed disabled:opacity-60"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 transition hover:text-slate-200"
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                  >
                    {showPassword ? (
                      <EyeOff className="h-5 w-5" />
                    ) : (
                      <Eye className="h-5 w-5" />
                    )}
                  </button>
                </div>
              </div>

              {/* SIGN IN */}
              <button
                type="button"
                onClick={handleLogin}
                disabled={loading}
                className="group mt-3 flex h-14 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-blue-500 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition duration-200 hover:-translate-y-0.5 hover:from-blue-500 hover:to-blue-400 hover:shadow-blue-500/30 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
              >
                {loading ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                    Signing in...
                  </>
                ) : (
                  <>
                    Sign in to your workspace
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </>
                )}
              </button>
            </div>

            {/* DIVIDER */}
            <div className="my-8 flex items-center gap-4">
              <div className="h-px flex-1 bg-white/[0.08]" />
              <span className="text-[10px] font-semibold tracking-[0.18em] text-slate-600">
                NEW TO LOOP?
              </span>
              <div className="h-px flex-1 bg-white/[0.08]" />
            </div>

            {/* SIGNUP LINK */}
            <p className="text-center text-sm text-slate-400">
              Don&apos;t have an account?{" "}
              <Link
                href="/signup"
                className="font-semibold text-blue-400 transition hover:text-blue-300"
              >
                Create an account
              </Link>
            </p>

            {/* SECURITY FOOTER */}
            <div className="mt-10 flex items-center justify-center gap-2 text-xs text-slate-600">
              <ShieldCheck className="h-4 w-4 shrink-0" />
              Your workspace is protected with secure authentication.
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
