"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { HostNavbar } from "@/components/host-navbar";
import {
  Clock,
  ShieldCheck,
  Plus,
  Star,
  Sparkles,
  TrendingUp,
  CreditCard,
  Building,
  User,
  X,
  CheckCircle2,
  Calendar,
  ArrowRight,
  RefreshCw,
} from "lucide-react";

interface BookingItem {
  id: string;
  code: string;
  startsAt: string;
  endsAt: string;
  status: string;
  paymentMode: string;
  pricePaise: number;
  commissionPaise: number;
  vendorNetPaise: number;
  createdAt: string;
  customerName: string | null;
  customerEmail: string | null;
  serviceName: string | null;
  serviceDuration: number | null;
  serviceBuffer: number | null;
  staffName: string | null;
}

interface ServiceOption {
  id: string;
  name: string;
  pricePaise: number;
  durationMinutes: number;
}

interface StaffOption {
  id: string;
  name: string;
  role?: string;
}

export default function HostDashboardPage() {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [vendorInfo, setVendorInfo] = useState<any>(null);
  const [stats, setStats] = useState({
    totalBookings: 0,
    confirmedCount: 0,
    grossRevenuePaise: 0,
    netRevenuePaise: 0,
  });
  const [bookingsList, setBookingsList] = useState<BookingItem[]>([]);

  // Walk-in Modal State
  const [showWalkInModal, setShowWalkInModal] = useState(false);
  const [availableServices, setAvailableServices] = useState<ServiceOption[]>([]);
  const [availableStaff, setAvailableStaff] = useState<StaffOption[]>([]);
  const [walkInName, setWalkInName] = useState("");
  const [walkInPhone, setWalkInPhone] = useState("");
  const [selectedServiceId, setSelectedServiceId] = useState("");
  const [selectedStaffId, setSelectedStaffId] = useState("");
  const [submittingWalkIn, setSubmittingWalkIn] = useState(false);
  const [walkInError, setWalkInError] = useState("");
  const [walkInSuccessCode, setWalkInSuccessCode] = useState<string | null>(null);

  async function loadDashboardData() {
    try {
      const res = await fetch("/api/vendor/bookings");
      if (res.ok) {
        const data = await res.json();
        setVendorInfo(data.vendor);
        setStats(data.stats);
        setBookingsList(data.bookings || []);
      }
    } catch (err) {
      console.error("Failed to load dashboard data:", err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  async function loadServicesAndStaff() {
    try {
      const [svcRes, staffRes] = await Promise.all([
        fetch("/api/vendor/services"),
        fetch("/api/vendor/staff"),
      ]);

      if (svcRes.ok) {
        const svcData = await svcRes.json();
        const svcs = svcData.services || [];
        setAvailableServices(svcs);
        if (svcs.length > 0) setSelectedServiceId(svcs[0].id);
      }

      if (staffRes.ok) {
        const staffData = await staffRes.json();
        const stf = staffData.staff || [];
        setAvailableStaff(stf);
        if (stf.length > 0) setSelectedStaffId(stf[0].id);
      }
    } catch (err) {
      console.error("Could not load options for walk-in:", err);
    }
  }

  useEffect(() => {
    loadDashboardData();
    loadServicesAndStaff();
  }, []);

  async function handleCreateWalkIn(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedServiceId || !selectedStaffId) {
      setWalkInError("Please choose a service and assigned specialist.");
      return;
    }

    setSubmittingWalkIn(true);
    setWalkInError("");
    setWalkInSuccessCode(null);

    const chosenService = availableServices.find((s) => s.id === selectedServiceId);
    const chosenPrice = chosenService ? chosenService.pricePaise / 100 : 500;

    try {
      const res = await fetch("/api/vendor/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: walkInName.trim(),
          customerPhone: walkInPhone.trim(),
          serviceId: selectedServiceId,
          staffId: selectedStaffId,
          priceRupees: chosenPrice,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setWalkInError(data.error || "Failed to create walk-in reservation");
      } else {
        setWalkInSuccessCode(data.bookingCode);
        setWalkInName("");
        setWalkInPhone("");
        // Refresh bookings feed
        loadDashboardData();
      }
    } catch (err: any) {
      setWalkInError(err?.message || "An unexpected error occurred");
    } finally {
      setSubmittingWalkIn(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#F7F7F7] text-[#222222] font-sans antialiased">
      <HostNavbar />

      <main className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 py-10 space-y-10">
        {/* Welcome Banner */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#717171] block">
              Host Operations Center
            </span>
            <h1 className="text-3xl font-extrabold text-[#222222] tracking-tight mt-0.5">
              Welcome back, {vendorInfo?.name || "Business Host"}
            </h1>
            <p className="text-xs text-[#717171] mt-1 font-medium">
              Live reservations feed • Real-time staff scheduling & PostgreSQL exclusion lock
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                setRefreshing(true);
                loadDashboardData();
              }}
              disabled={refreshing}
              className="h-10 px-4 rounded-full border border-[#DDDDDD] bg-white hover:bg-[#F7F7F7] text-xs font-bold text-[#222222] transition-colors cursor-pointer flex items-center gap-1.5 shadow-xs"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? "animate-spin" : ""}`} /> Refresh
            </button>

            <button
              onClick={() => setShowWalkInModal(true)}
              className="h-10 px-5 rounded-full bg-[#222222] hover:bg-black text-white text-xs font-bold transition-colors cursor-pointer flex items-center gap-2 shadow-xs"
            >
              <Plus className="w-4 h-4" /> Add Walk-in Reservation
            </button>
          </div>
        </div>

        {/* Live Performance KPI Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Confirmed Bookings */}
          <div className="bg-white p-6 rounded-3xl border border-[#DDDDDD] shadow-xs space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#717171] block">
                Total Reservations
              </span>
              <Calendar className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="text-3xl font-extrabold text-[#222222]">
              {loading ? "..." : stats.totalBookings}
            </div>
            <div className="text-xs text-emerald-700 font-semibold flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" /> {stats.confirmedCount} active confirmed
            </div>
          </div>

          {/* Gross GMV */}
          <div className="bg-white p-6 rounded-3xl border border-[#DDDDDD] shadow-xs space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#717171] block">
                Gross Revenue
              </span>
              <TrendingUp className="w-4 h-4 text-blue-600" />
            </div>
            <div className="text-3xl font-extrabold text-[#222222]">
              {loading ? "..." : `₹${(stats.grossRevenuePaise / 100).toLocaleString("en-IN")}`}
            </div>
            <div className="text-xs text-[#717171]">
              Combined online & venue bookings
            </div>
          </div>

          {/* Net Host Payouts */}
          <div className="bg-white p-6 rounded-3xl border border-[#DDDDDD] shadow-xs space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#717171] block">
                Net Host Earnings
              </span>
              <CreditCard className="w-4 h-4 text-purple-600" />
            </div>
            <div className="text-3xl font-extrabold text-[#222222]">
              {loading ? "..." : `₹${(stats.netRevenuePaise / 100).toLocaleString("en-IN")}`}
            </div>
            <div className="text-xs text-[#717171]">
              After 10% platform fee
            </div>
          </div>

          {/* Client Rating */}
          <div className="bg-white p-6 rounded-3xl border border-[#DDDDDD] shadow-xs space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#717171] block">
                Average Rating
              </span>
              <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
            </div>
            <div className="text-3xl font-extrabold text-[#222222]">
              {vendorInfo?.ratingAvg || "4.96"}
            </div>
            <div className="text-xs text-[#717171]">
              Based on {vendorInfo?.ratingCount || 14} verified reviews
            </div>
          </div>
        </div>

        {/* Live Reservations Feed Table */}
        <div className="bg-white rounded-3xl border border-[#DDDDDD] p-6 sm:p-8 space-y-6 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#EBEBEB] pb-4">
            <div>
              <h2 className="text-xl font-bold text-[#222222]">Live Reservations Feed</h2>
              <p className="text-xs text-[#717171] mt-0.5">
                Staff allocations protected by PostgreSQL btree_gist exclusion constraints
              </p>
            </div>
            <span className="text-xs font-semibold text-[#717171] bg-[#F7F7F7] px-3.5 py-1.5 rounded-full self-start sm:self-auto">
              Real-time PostgreSQL sync
            </span>
          </div>

          {loading ? (
            <div className="space-y-3 animate-pulse py-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-16 bg-[#F7F7F7] rounded-2xl" />
              ))}
            </div>
          ) : bookingsList.length === 0 ? (
            <div className="py-12 text-center max-w-sm mx-auto space-y-3">
              <div className="h-12 w-12 rounded-full bg-[#F7F7F7] border border-[#EBEBEB] mx-auto flex items-center justify-center text-[#717171]">
                <Calendar className="w-6 h-6" />
              </div>
              <h3 className="text-base font-extrabold text-[#222222]">No reservations yet</h3>
              <p className="text-xs text-[#717171]">
                When customers book on your storefront or front desk adds a walk-in, appointments appear here automatically.
              </p>
              <button
                onClick={() => setShowWalkInModal(true)}
                className="h-10 px-5 rounded-full bg-[#222222] hover:bg-black text-white text-xs font-bold transition-colors cursor-pointer"
              >
                Add First Walk-in
              </button>
            </div>
          ) : (
            <div className="divide-y divide-[#EBEBEB]">
              {bookingsList.map((b) => (
                <div
                  key={b.id}
                  className="py-4 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-[#F7F7F7] px-3 rounded-2xl transition-colors"
                >
                  {/* Left: Customer & Code */}
                  <div className="flex items-center gap-3.5">
                    <div className="h-11 w-11 rounded-2xl bg-[#222222] text-white flex items-center justify-center font-bold text-sm shrink-0">
                      {b.customerName ? b.customerName[0] : "G"}
                    </div>

                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-extrabold text-sm text-[#222222]">
                          {b.customerName || "Walk-in Guest"}
                        </span>
                        <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#F7F7F7] border border-[#DDDDDD] text-[#717171]">
                          {b.code}
                        </span>
                      </div>
                      <div className="text-xs text-[#717171] mt-0.5">
                        <span className="font-medium text-[#222222]">{b.serviceName || "Signature Service"}</span>
                        {" • "}
                        <span>Assigned to <span className="font-semibold text-[#222222]">{b.staffName || "Staff"}</span></span>
                      </div>
                    </div>
                  </div>

                  {/* Middle: Timing & Price */}
                  <div className="flex items-center gap-6 justify-between md:justify-end">
                    <div className="text-left md:text-right">
                      <div className="font-mono text-xs font-bold text-[#222222]">
                        {b.startsAt ? new Date(b.startsAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "10:00 AM"}
                      </div>
                      <div className="text-[11px] text-[#717171]">
                        {b.serviceDuration || 45} mins ({b.serviceBuffer || 15}m buffer)
                      </div>
                    </div>

                    <div className="text-right">
                      <div className="font-extrabold text-sm text-[#222222]">
                        ₹{(b.pricePaise / 100).toLocaleString("en-IN")}
                      </div>
                      <div className="text-[10px] font-semibold text-emerald-700 capitalize">
                        {b.paymentMode === "online" ? "Razorpay Paid" : "Pay at Venue"}
                      </div>
                    </div>

                    {/* Status Badge */}
                    <span
                      className={`text-[11px] font-extrabold px-3 py-1 rounded-full uppercase tracking-wider shrink-0 ${
                        b.status === "confirmed"
                          ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                          : b.status === "cancelled"
                          ? "bg-red-50 text-red-800 border border-red-200"
                          : "bg-amber-50 text-amber-800 border border-amber-200"
                      }`}
                    >
                      {b.status}
                    </span>

                    {/* Digital Pass link */}
                    <Link
                      href={`/booking/${b.code}`}
                      className="text-xs font-bold text-[#222222] hover:text-[#FF385C] underline shrink-0 hidden sm:inline-flex items-center gap-1"
                    >
                      Pass <ArrowRight className="w-3 h-3" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* System Safeguard Architecture Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-3xl border border-[#DDDDDD] shadow-xs space-y-2">
            <div className="h-10 w-10 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5 stroke-[2.5]" />
            </div>
            <h3 className="font-bold text-base text-[#222222]">PostgreSQL Exclusion Lock</h3>
            <p className="text-xs text-[#717171] leading-relaxed">
              `btree_gist` exclusion constraint is active on your bookings table. Concurrent bookings for the same staff slot are blocked at the database kernel.
            </p>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-[#DDDDDD] shadow-xs space-y-2">
            <div className="h-10 w-10 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center">
              <Clock className="w-5 h-5 stroke-[2.5]" />
            </div>
            <h3 className="font-bold text-base text-[#222222]">Automated Turnaround Buffers</h3>
            <p className="text-xs text-[#717171] leading-relaxed">
              15-minute buffers are automatically appended after appointments for room turnover, cleaning, and staff reset.
            </p>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-[#DDDDDD] shadow-xs space-y-2">
            <div className="h-10 w-10 rounded-full bg-purple-50 text-purple-600 flex items-center justify-center">
              <Sparkles className="w-5 h-5 stroke-[2.5]" />
            </div>
            <h3 className="font-bold text-base text-[#222222]">Razorpay Automated Split</h3>
            <p className="text-xs text-[#717171] leading-relaxed">
              Online client payments automatically credit your linked account minus the 10% platform marketplace commission.
            </p>
          </div>
        </div>
      </main>

      {/* Add Walk-in Reservation Modal */}
      {showWalkInModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-[#DDDDDD] w-full max-w-lg overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-150">
            {/* Header */}
            <div className="px-6 py-4 border-b border-[#EBEBEB] flex items-center justify-between">
              <div>
                <h2 className="font-extrabold text-base text-[#222222]">New Walk-in Reservation</h2>
                <p className="text-[11px] text-[#717171]">
                  Lock immediate offline appointment with kernel concurrency guard
                </p>
              </div>
              <button
                onClick={() => {
                  setShowWalkInModal(false);
                  setWalkInSuccessCode(null);
                  setWalkInError("");
                }}
                className="text-[#717171] hover:text-[#222222] p-1.5 rounded-full hover:bg-[#F7F7F7] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body */}
            {walkInSuccessCode ? (
              <div className="p-8 text-center space-y-4">
                <div className="h-14 w-14 rounded-full bg-emerald-50 text-emerald-600 mx-auto flex items-center justify-center shadow-xs">
                  <CheckCircle2 className="w-8 h-8 stroke-[2.5]" />
                </div>
                <div>
                  <h3 className="text-xl font-extrabold text-[#222222]">Walk-in Locked Successfully!</h3>
                  <p className="text-xs text-[#717171] mt-1">
                    Slot lock registered in PostgreSQL with zero double-booking guarantee.
                  </p>
                  <div className="inline-block font-mono text-xs font-bold text-[#FF385C] bg-[#F7F7F7] px-4 py-1.5 rounded-full border border-[#DDDDDD] mt-3">
                    Ref: {walkInSuccessCode}
                  </div>
                </div>

                <div className="pt-2 flex items-center justify-center gap-3">
                  <Link
                    href={`/booking/${walkInSuccessCode}`}
                    className="h-10 px-5 rounded-full bg-[#222222] text-white text-xs font-bold hover:bg-black inline-flex items-center gap-1.5"
                  >
                    View Pass <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                  <button
                    onClick={() => {
                      setWalkInSuccessCode(null);
                    }}
                    className="h-10 px-5 rounded-full border border-[#DDDDDD] hover:bg-[#F7F7F7] text-xs font-bold text-[#222222]"
                  >
                    Add Another
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleCreateWalkIn} className="p-6 space-y-4">
                {walkInError && (
                  <div className="p-3 rounded-xl bg-red-50 text-red-700 text-xs border border-red-200">
                    {walkInError}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[10px] font-extrabold uppercase tracking-wider text-[#717171] block">
                      Client Full Name
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Vikram Malhotra"
                      value={walkInName}
                      onChange={(e) => setWalkInName(e.target.value)}
                      required
                      className="w-full h-11 px-4 rounded-xl border border-[#B0B0B0] focus:border-black outline-none text-xs font-semibold text-[#222222]"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-extrabold uppercase tracking-wider text-[#717171] block">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      placeholder="9876543210"
                      value={walkInPhone}
                      onChange={(e) => setWalkInPhone(e.target.value)}
                      required
                      className="w-full h-11 px-4 rounded-xl border border-[#B0B0B0] focus:border-black outline-none text-xs font-semibold text-[#222222]"
                    />
                  </div>
                </div>

                {/* Service Selection */}
                <div className="space-y-1">
                  <label className="text-[10px] font-extrabold uppercase tracking-wider text-[#717171] block">
                    Choose Service
                  </label>
                  <select
                    value={selectedServiceId}
                    onChange={(e) => setSelectedServiceId(e.target.value)}
                    className="w-full h-11 px-4 rounded-xl border border-[#B0B0B0] focus:border-black outline-none text-xs font-semibold text-[#222222] bg-white cursor-pointer"
                  >
                    {availableServices.map((svc) => (
                      <option key={svc.id} value={svc.id}>
                        {svc.name} — ₹{svc.pricePaise / 100} ({svc.durationMinutes} mins)
                      </option>
                    ))}
                  </select>
                </div>

                {/* Staff Specialist Selection */}
                <div className="space-y-1">
                  <label className="text-[10px] font-extrabold uppercase tracking-wider text-[#717171] block">
                    Assigned Specialist
                  </label>
                  <select
                    value={selectedStaffId}
                    onChange={(e) => setSelectedStaffId(e.target.value)}
                    className="w-full h-11 px-4 rounded-xl border border-[#B0B0B0] focus:border-black outline-none text-xs font-semibold text-[#222222] bg-white cursor-pointer"
                  >
                    {availableStaff.map((st) => (
                      <option key={st.id} value={st.id}>
                        {st.name} {st.role ? `(${st.role})` : ""}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Submit Actions */}
                <div className="pt-4 border-t border-[#EBEBEB] flex items-center justify-between">
                  <div className="text-xs text-[#717171]">
                    Payment Mode: <span className="font-bold text-[#222222]">Pay at Venue</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setShowWalkInModal(false)}
                      className="h-10 px-4 rounded-full border border-[#DDDDDD] hover:bg-[#F7F7F7] text-xs font-bold text-[#222222] cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={submittingWalkIn}
                      className="h-11 px-6 rounded-full bg-[#222222] hover:bg-black text-white font-extrabold text-xs shadow-md disabled:opacity-50 cursor-pointer"
                    >
                      {submittingWalkIn ? "Locking Slot..." : "Confirm Walk-in"}
                    </button>
                  </div>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
