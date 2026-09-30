"use client";

import { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { CheckCircle2, ArrowLeft } from "lucide-react";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const isRegistered = searchParams.get("registered") === "true";
  const callbackUrl = searchParams.get("callbackUrl");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleEmailLogin(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      let res = await authClient.signIn.email({
        email,
        password,
      });

      // Self-healing: if demo account hasn't been seeded yet, auto-seed database and retry
      if (
        res.error &&
        ["customer@slotly.app", "vendor@aura-spa.com", "admin@slotly.app"].includes(email)
      ) {
        await fetch("/api/seed/demo-users", { method: "POST" });
        res = await authClient.signIn.email({
          email,
          password,
        });
      }

      if (res.error) {
        setError(res.error.message || "Failed to sign in. Please check your credentials.");
      } else {
        const orgsRes = await authClient.organization.list();
        const userOrgs = orgsRes?.data || [];

        if (userOrgs.length > 0) {
          await authClient.organization.setActive({
            organizationId: userOrgs[0].id,
          });
          router.push(callbackUrl || "/dashboard");
        } else {
          const session = await authClient.getSession();
          const role = (session?.data?.user as any)?.role || "customer";
          const isVendorIntent = searchParams.get("role") === "vendor" || role === "vendor";

          if (callbackUrl) {
            router.push(callbackUrl);
          } else if (role === "admin") {
            router.push("/admin");
          } else if (isVendorIntent) {
            router.push("/onboarding");
          } else {
            router.push("/");
          }
        }
      }
    } catch (err: any) {
      setError(err?.message || "An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogleLogin() {
    setError(null);
    try {
      const isVendorIntent = searchParams.get("role") === "vendor";
      const targetCallback = callbackUrl || (isVendorIntent ? "/onboarding" : "/");
      await authClient.signIn.social({
        provider: "google",
        callbackURL: targetCallback,
      });
    } catch (err: any) {
      setError(err?.message || "Failed to initiate Google sign in.");
    }
  }

  return (
    <div className="w-full max-w-md bg-white rounded-3xl border border-[#DDDDDD] shadow-[0_6px_20px_rgba(0,0,0,0.08)] overflow-hidden">
      {/* Top Header */}
      <div className="px-6 py-4 border-b border-[#EBEBEB] text-center relative flex items-center justify-center">
        <Link
          href="/"
          className="absolute left-6 text-[#222222] hover:opacity-70 transition-opacity"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <span className="font-extrabold text-sm text-[#222222]">Log in or sign up</span>
      </div>

      <div className="p-6 sm:p-8 space-y-6">
        <div>
          <h1 className="text-2xl font-extrabold text-[#222222] tracking-tight">
            Welcome to Slotly
          </h1>
          <p className="text-xs text-[#717171] mt-1">Book services or manage your business</p>
        </div>

        {isRegistered && (
          <div className="p-3 text-xs rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200 flex items-center gap-2 font-medium">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>Account created! Please enter your credentials to log in.</span>
          </div>
        )}

        {error && (
          <div className="p-3 text-xs rounded-xl bg-red-50 text-red-700 border border-red-200 font-medium">
            {error}
          </div>
        )}

        {/* 1-Click Demo Accounts (Section 16 Portfolio Spec) */}
        <div className="p-4 rounded-2xl bg-[#F7F7F7] border border-[#EBEBEB] space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#717171]">
              One-Click Demo Profiles
            </span>
            <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-rose-50 text-[#FF385C] border border-rose-100">
              Instant Access
            </span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => {
                setEmail("customer@slotly.app");
                setPassword("CustomerPass123!");
              }}
              className="p-2 rounded-xl bg-white border border-[#DDDDDD] hover:border-black text-center transition-all cursor-pointer shadow-xs group"
            >
              <span className="text-xs font-bold text-[#222222] block group-hover:text-[#FF385C]">
                Customer
              </span>
              <span className="text-[10px] text-[#717171] block">Book Services</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setEmail("vendor@aura-spa.com");
                setPassword("VendorPass123!");
              }}
              className="p-2 rounded-xl bg-white border border-[#DDDDDD] hover:border-black text-center transition-all cursor-pointer shadow-xs group"
            >
              <span className="text-xs font-bold text-[#222222] block group-hover:text-[#FF385C]">
                Host
              </span>
              <span className="text-[10px] text-[#717171] block">Dashboard</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setEmail("admin@slotly.app");
                setPassword("AdminPass123!");
              }}
              className="p-2 rounded-xl bg-white border border-[#DDDDDD] hover:border-black text-center transition-all cursor-pointer shadow-xs group"
            >
              <span className="text-xs font-bold text-[#222222] block group-hover:text-[#FF385C]">
                Admin
              </span>
              <span className="text-[10px] text-[#717171] block">Platform Ops</span>
            </button>
          </div>
        </div>

        <form onSubmit={handleEmailLogin} className="space-y-4">
          <div className="rounded-2xl border border-[#B0B0B0] overflow-hidden focus-within:border-black transition-colors">
            <div className="p-3 border-b border-[#B0B0B0]">
              <label className="text-[10px] font-extrabold uppercase tracking-wider text-[#717171] block">
                Email
              </label>
              <input
                type="email"
                placeholder="you@domain.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full text-xs font-semibold text-[#222222] outline-none pt-0.5 bg-transparent"
              />
            </div>

            <div className="p-3">
              <label className="text-[10px] font-extrabold uppercase tracking-wider text-[#717171] block">
                Password
              </label>
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full text-xs font-semibold text-[#222222] outline-none pt-0.5 bg-transparent"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full h-12 rounded-xl bg-gradient-to-r from-[#E61E4D] via-[#E31C5F] to-[#D70466] hover:opacity-95 text-white font-extrabold text-sm shadow-md transition-all cursor-pointer disabled:opacity-50"
          >
            {loading ? "Signing in..." : "Continue with Email"}
          </button>
        </form>

        <div className="flex items-center gap-3">
          <div className="flex-1 h-px bg-[#DDDDDD]" />
          <span className="text-[11px] font-semibold text-[#717171] uppercase">or</span>
          <div className="flex-1 h-px bg-[#DDDDDD]" />
        </div>

        <button
          type="button"
          onClick={handleGoogleLogin}
          className="w-full h-12 rounded-xl border border-[#222222] hover:bg-[#F7F7F7] text-[#222222] font-semibold text-xs transition-colors flex items-center justify-center gap-3 cursor-pointer"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24">
            <path
              fill="#4285F4"
              d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.17z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.34 24 12 24z"
            />
            <path
              fill="#FBBC05"
              d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.17 0 9.99 0 12s.45 3.83 1.25 5.42l4.03-3.15z"
            />
            <path
              fill="#EA4335"
              d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.34 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
            />
          </svg>
          Continue with Google
        </button>

        <div className="text-center text-xs text-[#717171]">
          Don&apos;t have an account?{" "}
          <Link href="/register" className="font-extrabold text-[#222222] underline">
            Sign up
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-[#F7F7F7] flex items-center justify-center p-4">
      <Suspense fallback={<div className="text-xs text-[#717171]">Loading...</div>}>
        <LoginForm />
      </Suspense>
    </div>
  );
}
