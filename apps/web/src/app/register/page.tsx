"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { ArrowLeft, User, Building2 } from "lucide-react";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"customer" | "vendor">("customer");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await authClient.signUp.email({
        name,
        email,
        password,
      });

      if (res.error) {
        setError(res.error.message || "Failed to create account.");
      } else {
        await authClient.signOut();
        const targetUrl =
          role === "vendor"
            ? "/login?registered=true&role=vendor"
            : "/login?registered=true";
        router.push(targetUrl);
      }
    } catch (err: any) {
      setError(err?.message || "An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogleSignUp() {
    setError(null);
    try {
      await authClient.signIn.social({
        provider: "google",
        callbackURL: role === "vendor" ? "/onboarding" : "/",
      });
    } catch (err: any) {
      setError(err?.message || "Failed to initiate Google sign in.");
    }
  }

  return (
    <div className="min-h-screen bg-[#F7F7F7] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-3xl border border-[#DDDDDD] shadow-[0_6px_20px_rgba(0,0,0,0.08)] overflow-hidden">
        {/* Top Header */}
        <div className="px-6 py-4 border-b border-[#EBEBEB] text-center relative flex items-center justify-center">
          <Link
            href="/"
            className="absolute left-6 text-[#222222] hover:opacity-70 transition-opacity"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <span className="font-extrabold text-sm text-[#222222]">Finish signing up</span>
        </div>

        <div className="p-6 sm:p-8 space-y-6">
          {error && (
            <div className="p-3 text-xs rounded-xl bg-red-50 text-red-700 border border-red-200 font-medium">
              {error}
            </div>
          )}

          {/* Profile Choice Pills (Airbnb segmented control) */}
          <div className="grid grid-cols-2 gap-1.5 p-1 bg-[#F7F7F7] rounded-2xl border border-[#EBEBEB]">
            <button
              type="button"
              className={`py-2 px-3 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer ${
                role === "customer"
                  ? "bg-white text-[#222222] shadow-xs"
                  : "text-[#717171] hover:text-[#222222]"
              }`}
              onClick={() => setRole("customer")}
            >
              <User className="w-3.5 h-3.5" />
              <span>Customer</span>
            </button>
            <button
              type="button"
              className={`py-2 px-3 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer ${
                role === "vendor"
                  ? "bg-white text-[#222222] shadow-xs"
                  : "text-[#717171] hover:text-[#222222]"
              }`}
              onClick={() => setRole("vendor")}
            >
              <Building2 className="w-3.5 h-3.5 text-[#FF385C]" />
              <span>Host / Vendor</span>
            </button>
          </div>

          <form onSubmit={handleRegister} className="space-y-4">
            <div className="rounded-2xl border border-[#B0B0B0] overflow-hidden focus-within:border-black transition-colors">
              <div className="p-3 border-b border-[#B0B0B0]">
                <label className="text-[10px] font-extrabold uppercase tracking-wider text-[#717171] block">
                  Legal Name
                </label>
                <input
                  type="text"
                  placeholder="First and last name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className="w-full text-xs font-semibold text-[#222222] outline-none pt-0.5 bg-transparent"
                />
              </div>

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
                  placeholder="At least 8 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={8}
                  className="w-full text-xs font-semibold text-[#222222] outline-none pt-0.5 bg-transparent"
                />
              </div>
            </div>

            <p className="text-[11px] text-[#717171] leading-relaxed">
              By selecting Agree and continue, I agree to Slotly&apos;s Terms of Service and
              Privacy Policy.
            </p>

            <button
              type="submit"
              disabled={loading}
              className="w-full h-12 rounded-xl bg-gradient-to-r from-[#E61E4D] via-[#E31C5F] to-[#D70466] hover:opacity-95 text-white font-extrabold text-sm shadow-md transition-all cursor-pointer disabled:opacity-50"
            >
              {loading ? "Creating Account..." : "Agree and continue"}
            </button>
          </form>

          <div className="flex items-center gap-3">
            <div className="flex-1 h-px bg-[#DDDDDD]" />
            <span className="text-[11px] font-semibold text-[#717171] uppercase">or</span>
            <div className="flex-1 h-px bg-[#DDDDDD]" />
          </div>

          <button
            type="button"
            onClick={handleGoogleSignUp}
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
            Already have an account?{" "}
            <Link href="/login" className="font-extrabold text-[#222222] underline">
              Log in
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
