"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { ArrowLeft, Sparkles, Building2 } from "lucide-react";

export default function OnboardingPage() {
  const router = useRouter();
  const [businessName, setBusinessName] = useState("");
  const [slug, setSlug] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function handleNameChange(name: string) {
    setBusinessName(name);
    const generated = name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, "")
      .replace(/\s+/g, "-");
    setSlug(generated);
  }

  async function handleCreateBusiness(e: React.FormEvent) {
    e.preventDefault();
    if (!businessName.trim() || !slug.trim()) return;

    setLoading(true);
    setError(null);

    try {
      const res = await authClient.organization.create({
        name: businessName.trim(),
        slug: slug.trim(),
      });

      if (res.error) {
        setError(res.error.message || "Failed to create business profile.");
      } else {
        if (res.data?.id) {
          await authClient.organization.setActive({
            organizationId: res.data.id,
          });
        }
        router.push("/dashboard");
        router.refresh();
      }
    } catch (err: any) {
      setError(err?.message || "An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-white text-[#222222] font-sans antialiased flex flex-col justify-between">
      {/* Header */}
      <header className="h-20 border-b border-[#EBEBEB] flex items-center justify-between px-6 sm:px-12">
        <Link href="/" className="flex items-center gap-2">
          <div className="h-9 w-9 rounded-full bg-[#FF385C] flex items-center justify-center text-white font-extrabold text-lg">
            S
          </div>
          <span className="font-extrabold text-xl tracking-tight text-[#FF385C]">
            slotly
          </span>
        </Link>

        <Link
          href="/"
          className="text-xs font-semibold text-[#717171] hover:text-[#222222] border border-[#DDDDDD] px-4 py-2 rounded-full hover:shadow-xs transition-all"
        >
          Exit to Marketplace
        </Link>
      </header>

      {/* Main Form Center */}
      <main className="max-w-xl w-full mx-auto px-6 py-12 space-y-8">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold bg-[#FF385C]/10 text-[#FF385C]">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Slotly Setup</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#222222]">
            What is your business name?
          </h1>
          <p className="text-sm text-[#717171]">
            This will be displayed on your marketplace profile and customer booking confirmations.
          </p>
        </div>

        {error && (
          <div className="p-4 rounded-2xl bg-red-50 text-red-700 text-xs border border-red-200 font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleCreateBusiness} className="space-y-6">
          <div className="space-y-2">
            <label className="text-xs font-extrabold uppercase tracking-wider text-[#222222] block">
              Business / Store Name
            </label>
            <input
              type="text"
              placeholder="e.g. Aura Luxury Salon"
              value={businessName}
              onChange={(e) => handleNameChange(e.target.value)}
              required
              className="w-full h-14 px-4 rounded-2xl border border-[#B0B0B0] focus:border-black focus:ring-1 focus:ring-black outline-none text-base text-[#222222] font-semibold transition-all shadow-xs"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-extrabold uppercase tracking-wider text-[#222222] block">
              Unique URL Slug
            </label>
            <div className="flex items-center rounded-2xl border border-[#B0B0B0] px-4 h-14 bg-[#F7F7F7]">
              <span className="text-xs text-[#717171] font-mono select-none">slotly.app/v/</span>
              <input
                type="text"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                required
                className="w-full text-xs font-mono font-bold text-[#222222] bg-transparent outline-none pl-1"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full h-14 rounded-full bg-[#FF385C] hover:bg-[#E00B41] text-white font-extrabold text-sm shadow-md shadow-[#FF385C]/20 transition-all cursor-pointer disabled:opacity-50"
          >
            {loading ? "Activating your business..." : "Publish Business Profile"}
          </button>
        </form>
      </main>

      {/* Footer */}
      <footer className="h-16 border-t border-[#EBEBEB] flex items-center justify-between px-6 sm:px-12 text-xs text-[#717171]">
        <span>Step 1 of 1 • Instant activation</span>
        <span>Zero fees to list</span>
      </footer>
    </div>
  );
}
