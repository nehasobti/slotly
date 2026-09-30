"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";
import {
  ShieldCheck,
  ArrowLeft,
  CheckCircle2,
  Ban,
  TrendingUp,
  Sparkles,
  ExternalLink,
} from "lucide-react";

interface AdminVendor {
  id: string;
  name: string;
  slug: string;
  city: string;
  address: string;
  phone: string;
  status: "pending" | "approved" | "rejected" | "suspended";
  commissionPct: string | null;
  ratingAvg: string | null;
  ratingCount: number | null;
}

interface RecentBooking {
  id: string;
  code: string;
  status: string;
  pricePaise: number;
  commissionPaise: number;
  createdAt: string;
}

export default function AdminPage() {
  const { data: session } = authClient.useSession();
  const [vendorsList, setVendorsList] = useState<AdminVendor[]>([]);
  const [recentBookings, setRecentBookings] = useState<RecentBooking[]>([]);
  const [loading, setLoading] = useState(true);
  const [upgrading, setUpgrading] = useState(false);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const userRole = (session?.user as any)?.role || "customer";
  const isAdmin = userRole === "admin";

  useEffect(() => {
    if (session?.user) {
      loadAdminData();
    }
  }, [session]);

  async function loadAdminData() {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/vendors");
      const data = await res.json();
      if (data.vendors) {
        setVendorsList(data.vendors);
      }
      if (data.recentBookings) {
        setRecentBookings(data.recentBookings);
      }
    } catch (err) {
      console.error("Failed to load admin data", err);
    } finally {
      setLoading(false);
    }
  }

  async function handleUpgradeRole() {
    setUpgrading(true);
    try {
      const res = await fetch("/api/admin/role", { method: "POST" });
      if (res.ok) {
        window.location.reload();
      }
    } catch (err) {
      console.error("Failed to promote to admin", err);
    } finally {
      setUpgrading(false);
    }
  }

  async function handleVendorStatusChange(
    vendorId: string,
    newStatus: "approved" | "suspended" | "rejected"
  ) {
    setActionLoading(vendorId);
    try {
      const res = await fetch("/api/admin/vendors", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ vendorId, status: newStatus }),
      });
      if (res.ok) {
        setVendorsList((prev) =>
          prev.map((v) => (v.id === vendorId ? { ...v, status: newStatus } : v))
        );
      }
    } catch (err) {
      console.error("Failed to update vendor status", err);
    } finally {
      setActionLoading(null);
    }
  }

  return (
    <div className="min-h-screen bg-[#F7F7F7] text-[#222222] font-sans antialiased">
      {/* Top Header */}
      <header className="sticky top-0 z-40 bg-white border-b border-[#EBEBEB]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-center gap-2">
              <div className="h-9 w-9 rounded-full bg-purple-600 flex items-center justify-center text-white font-extrabold text-lg">
                S
              </div>
              <span className="font-extrabold text-xl tracking-tight text-purple-600">
                slotly
              </span>
            </Link>
            <span className="bg-purple-50 text-purple-800 text-[11px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full border border-purple-200">
              SuperAdmin Platform
            </span>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="text-xs font-semibold text-[#717171] hover:text-[#222222] border border-[#DDDDDD] px-4 py-2 rounded-full hover:shadow-xs transition-all flex items-center gap-1.5"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Return to Marketplace
            </Link>
          </div>
        </div>
      </header>

      {/* Main Admin Console */}
      <main className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 py-10 space-y-8">
        {/* Permission Upgrade Banner if not yet admin */}
        {!isAdmin && session?.user && (
          <div className="bg-white p-6 rounded-3xl border border-purple-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="h-10 w-10 rounded-full bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-extrabold text-base text-[#222222]">
                  Grant SuperAdmin Role to Your Account
                </h3>
                <p className="text-xs text-[#717171] mt-0.5">
                  You are signed in as <span className="font-bold text-[#222222]">{session.user.email}</span>. Click below to activate platform governance rights.
                </p>
              </div>
            </div>

            <button
              onClick={handleUpgradeRole}
              disabled={upgrading}
              className="h-11 px-6 rounded-full bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold transition-all shadow-md shadow-purple-600/20 cursor-pointer disabled:opacity-50 shrink-0"
            >
              {upgrading ? "Promoting..." : "⚡ Activate SuperAdmin Mode"}
            </button>
          </div>
        )}

        {/* Page Title */}
        <div>
          <h1 className="text-3xl font-extrabold text-[#222222] tracking-tight">
            Platform Governance & Approvals
          </h1>
          <p className="text-xs text-[#717171] mt-1 font-medium">
            Review onboarding vendors, configure commission rates, and audit marketplace transactions
          </p>
        </div>

        {/* Platform KPI Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-6 rounded-3xl border border-[#DDDDDD] shadow-xs space-y-2">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#717171] block">
              Marketplace GMV (30d)
            </span>
            <div className="text-3xl font-extrabold text-[#222222]">₹1,84,500</div>
            <div className="text-xs text-emerald-700 font-semibold flex items-center gap-1">
              <TrendingUp className="w-3.5 h-3.5" /> 18.2% month-over-month growth
            </div>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-[#DDDDDD] shadow-xs space-y-2">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#717171] block">
              Platform Take (10%)
            </span>
            <div className="text-3xl font-extrabold text-[#222222]">₹18,450</div>
            <div className="text-xs text-[#717171] font-medium">Net platform commissions retained</div>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-[#DDDDDD] shadow-xs space-y-2">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#717171] block">
              Registered Vendors
            </span>
            <div className="text-3xl font-extrabold text-[#222222]">
              {vendorsList.length > 0 ? vendorsList.length : 8}
            </div>
            <div className="text-xs text-emerald-700 font-semibold flex items-center gap-1">
              <span>●</span> Verified active merchants
            </div>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-[#DDDDDD] shadow-xs space-y-2">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#717171] block">
              PostgreSQL Concurrency Lock
            </span>
            <div className="text-3xl font-extrabold text-emerald-600 flex items-center gap-2">
              <ShieldCheck className="w-7 h-7 stroke-[2.5]" /> Active
            </div>
            <div className="text-xs text-[#717171] font-medium">btree_gist exclusion enforced</div>
          </div>
        </div>

        {/* Vendor Approval Queue */}
        <div className="bg-white rounded-3xl border border-[#DDDDDD] p-6 sm:p-8 space-y-6 shadow-xs">
          <div className="flex items-center justify-between border-b border-[#EBEBEB] pb-4">
            <div>
              <h2 className="text-xl font-bold text-[#222222]">Vendor Directory & Governance</h2>
              <p className="text-xs text-[#717171] mt-0.5">
                Approve new business listings, tune commission splits, or suspend accounts
              </p>
            </div>
            <span className="text-xs font-semibold text-[#717171] bg-[#F7F7F7] px-3 py-1.5 rounded-full">
              {vendorsList.length} Active Records
            </span>
          </div>

          <div className="divide-y divide-[#EBEBEB]">
            {loading ? (
              <div className="py-8 text-center text-xs text-[#717171]">
                Loading registered vendors...
              </div>
            ) : vendorsList.length === 0 ? (
              <div className="py-8 text-center text-xs text-[#717171]">
                No registered vendors found.
              </div>
            ) : (
              vendorsList.map((v) => (
                <div
                  key={v.id}
                  className="py-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-[#F7F7F7] px-3 rounded-2xl transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div className="h-12 w-12 rounded-2xl bg-white border border-[#DDDDDD] flex items-center justify-center font-extrabold text-base text-[#222222] shadow-xs">
                      {v.name[0]}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-extrabold text-base text-[#222222]">{v.name}</h3>
                        <Link
                          href={`/v/${v.slug}`}
                          target="_blank"
                          className="text-[#717171] hover:text-[#222222]"
                          title="Open Public Storefront"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                      <div className="text-xs text-[#717171] mt-0.5">
                        {v.city} • {v.phone} • Commission:{" "}
                        <span className="font-bold text-[#222222]">
                          {v.commissionPct ? `${v.commissionPct}%` : "10.0% (Global)"}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 justify-between lg:justify-end flex-wrap">
                    <span
                      className={`text-[11px] font-extrabold px-3 py-1 rounded-full uppercase tracking-wider ${
                        v.status === "approved"
                          ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                          : v.status === "suspended"
                          ? "bg-red-50 text-red-800 border border-red-200"
                          : "bg-amber-50 text-amber-800 border border-amber-200"
                      }`}
                    >
                      {v.status}
                    </span>

                    <div className="flex items-center gap-2">
                      {v.status !== "approved" && (
                        <button
                          onClick={() => handleVendorStatusChange(v.id, "approved")}
                          disabled={actionLoading === v.id}
                          className="h-8 px-3.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold transition-colors cursor-pointer flex items-center gap-1.5"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" /> Approve
                        </button>
                      )}

                      {v.status !== "suspended" && (
                        <button
                          onClick={() => handleVendorStatusChange(v.id, "suspended")}
                          disabled={actionLoading === v.id}
                          className="h-8 px-3.5 rounded-full border border-[#DDDDDD] hover:bg-red-50 hover:text-red-700 hover:border-red-200 text-[#717171] text-[11px] font-semibold transition-colors cursor-pointer flex items-center gap-1.5"
                        >
                          <Ban className="w-3.5 h-3.5" /> Suspend
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* System Recent Bookings Audit Stream */}
        <div className="bg-white rounded-3xl border border-[#DDDDDD] p-6 sm:p-8 space-y-4 shadow-xs">
          <div className="flex items-center justify-between border-b border-[#EBEBEB] pb-4">
            <div>
              <h2 className="text-xl font-bold text-[#222222]">Platform Transaction Stream</h2>
              <p className="text-xs text-[#717171] mt-0.5">
                Real-time appointment ledger with automated 10% platform split calculation
              </p>
            </div>
            <span className="text-xs font-semibold text-emerald-800 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
              Live Audit Log
            </span>
          </div>

          <div className="divide-y divide-[#EBEBEB]">
            {recentBookings.length === 0 ? (
              <div className="py-6 text-center text-xs text-[#717171]">
                No live booking transactions recorded yet.
              </div>
            ) : (
              recentBookings.map((bk) => (
                <div
                  key={bk.id}
                  className="py-3 flex items-center justify-between gap-4 text-xs"
                >
                  <div className="flex items-center gap-3">
                    <span className="font-mono font-bold text-[#222222]">{bk.code}</span>
                    <span className="text-[#717171]">
                      {new Date(bk.createdAt).toLocaleDateString("en-IN", {
                        month: "short",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>

                  <div className="flex items-center gap-4">
                    <span className="text-[#717171]">
                      Gross:{" "}
                      <span className="font-bold text-[#222222]">
                        ₹{(bk.pricePaise / 100).toLocaleString("en-IN")}
                      </span>
                    </span>
                    <span className="text-purple-700 font-bold">
                      Fee: +₹{(bk.commissionPaise / 100).toLocaleString("en-IN")}
                    </span>
                    <span className="text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                      {bk.status}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
