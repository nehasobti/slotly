import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { SignOutButton } from "@/components/sign-out-button";
import {
  Calendar,
  Users,
  Briefcase,
  TrendingUp,
  Clock,
  ShieldCheck,
  CheckCircle2,
  ExternalLink,
  Plus,
  ArrowRight,
  Star,
  Sparkles,
} from "lucide-react";

export default async function DashboardPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/login?callbackUrl=/dashboard");
  }

  const isVendorOrAdmin = session.user.role === "vendor" || session.user.role === "admin";
  const hasActiveOrg = Boolean(session.session?.activeOrganizationId);

  if (!isVendorOrAdmin && !hasActiveOrg) {
    redirect("/onboarding");
  }

  const businessName = session.user.name || "My Business";

  return (
    <div className="min-h-screen bg-[#F7F7F7] text-[#222222] font-sans antialiased">
      {/* Airbnb Host Top Navigation */}
      <header className="sticky top-0 z-40 bg-white border-b border-[#EBEBEB]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 h-20 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <Link href="/" className="flex items-center gap-2">
              <div className="h-9 w-9 rounded-full bg-[#FF385C] flex items-center justify-center text-white font-extrabold text-lg">
                S
              </div>
              <span className="font-extrabold text-xl tracking-tight text-[#FF385C]">
                slotly
              </span>
            </Link>

            {/* Host navigation pills */}
            <nav className="hidden md:flex items-center gap-1 font-semibold text-xs text-[#222222]">
              <span className="bg-[#F7F7F7] px-4 py-2.5 rounded-full cursor-pointer">
                Today
              </span>
              <span className="hover:bg-[#F7F7F7] px-4 py-2.5 rounded-full cursor-pointer text-[#717171] hover:text-[#222222] transition-colors">
                Calendar & Slots
              </span>
              <span className="hover:bg-[#F7F7F7] px-4 py-2.5 rounded-full cursor-pointer text-[#717171] hover:text-[#222222] transition-colors">
                Services
              </span>
              <span className="hover:bg-[#F7F7F7] px-4 py-2.5 rounded-full cursor-pointer text-[#717171] hover:text-[#222222] transition-colors">
                Staff
              </span>
              <span className="hover:bg-[#F7F7F7] px-4 py-2.5 rounded-full cursor-pointer text-[#717171] hover:text-[#222222] transition-colors">
                Earnings
              </span>
            </nav>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="text-xs font-semibold text-[#222222] hover:bg-[#F7F7F7] px-3.5 py-2 rounded-full transition-colors hidden sm:inline-block"
            >
              Switch to Customer Mode
            </Link>
            <SignOutButton />
          </div>
        </div>
      </header>

      {/* Main Host Content */}
      <main className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 py-10 space-y-10">
        {/* Welcome Banner */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-[#222222] tracking-tight">
              Welcome back, {businessName}
            </h1>
            <p className="text-xs text-[#717171] mt-1 font-medium">
              Host dashboard • Real-time staff scheduling & reservation engine
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button className="h-10 px-5 rounded-full bg-[#222222] hover:bg-black text-white text-xs font-bold transition-colors cursor-pointer flex items-center gap-2">
              <Plus className="w-4 h-4" /> Add Walk-in Reservation
            </button>
          </div>
        </div>

        {/* Airbnb Style Performance Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-6 rounded-2xl border border-[#DDDDDD] shadow-xs space-y-2">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#717171] block">
              Today&apos;s Reservations
            </span>
            <div className="text-3xl font-extrabold text-[#222222]">14 slots</div>
            <div className="text-xs text-emerald-700 font-semibold flex items-center gap-1">
              <span>●</span> 11 confirmed, 3 arriving soon
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-[#DDDDDD] shadow-xs space-y-2">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#717171] block">
              30-Day Gross Revenue
            </span>
            <div className="text-3xl font-extrabold text-[#222222]">₹84,500</div>
            <div className="text-xs text-emerald-700 font-semibold flex items-center gap-1">
              <span>↑</span> 18.2% more than last month
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-[#DDDDDD] shadow-xs space-y-2">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#717171] block">
              Overall Guest Rating
            </span>
            <div className="text-3xl font-extrabold text-[#222222] flex items-center gap-1.5">
              <span>4.96</span>
              <Star className="w-5 h-5 fill-[#222222] text-[#222222]" />
            </div>
            <div className="text-xs text-[#717171] font-medium">186 verified customer reviews</div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-[#DDDDDD] shadow-xs space-y-2">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#717171] block">
              Active Staff Roster
            </span>
            <div className="text-3xl font-extrabold text-[#222222]">5 on duty</div>
            <div className="text-xs text-[#717171] font-medium">Working hours synced with Google</div>
          </div>
        </div>

        {/* Today's Schedule Card (Airbnb Guest Card Style) */}
        <div className="bg-white rounded-3xl border border-[#DDDDDD] p-6 sm:p-8 space-y-6 shadow-xs">
          <div className="flex items-center justify-between border-b border-[#EBEBEB] pb-4">
            <div>
              <h2 className="text-xl font-bold text-[#222222]">Today&apos;s Reservations</h2>
              <p className="text-xs text-[#717171] mt-0.5">
                Staff allocations protected by PostgreSQL concurrency locks
              </p>
            </div>
            <span className="text-xs font-semibold text-[#717171] bg-[#F7F7F7] px-3 py-1.5 rounded-full">
              Today, October 1
            </span>
          </div>

          <div className="divide-y divide-[#EBEBEB]">
            {[
              {
                time: "10:00 AM",
                duration: "45 mins",
                customer: "Ananya Sharma",
                service: "Classic Haircut & Styling",
                staff: "Alex Rivera",
                amount: "₹499",
                status: "Confirmed",
              },
              {
                time: "11:30 AM",
                duration: "45 mins",
                customer: "Rahul Verma",
                service: "Deep Tissue Massage",
                staff: "Elena Chen",
                amount: "₹1,200",
                status: "Confirmed",
              },
              {
                time: "02:00 PM",
                duration: "60 mins",
                customer: "Priya Nair",
                service: "Skin Glow Facial",
                staff: "Sara Khan",
                amount: "₹850",
                status: "Pending Payment",
              },
              {
                time: "04:30 PM",
                duration: "30 mins",
                customer: "Karthik Iyer",
                service: "Beard Trim & Clean Up",
                staff: "Alex Rivera",
                amount: "₹350",
                status: "Confirmed",
              },
            ].map((booking, idx) => (
              <div
                key={idx}
                className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#F7F7F7] px-3 rounded-2xl transition-colors"
              >
                <div className="flex items-center gap-4">
                  <div className="h-12 w-12 rounded-full bg-[#F7F7F7] border border-[#DDDDDD] flex items-center justify-center font-bold text-sm text-[#222222]">
                    {booking.customer[0]}
                  </div>

                  <div>
                    <div className="font-bold text-sm text-[#222222]">{booking.customer}</div>
                    <div className="text-xs text-[#717171]">
                      {booking.service} • Assigned to{" "}
                      <span className="font-semibold text-[#222222]">{booking.staff}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-6 justify-between sm:justify-end">
                  <div className="text-right">
                    <div className="font-mono text-xs font-bold text-[#222222]">{booking.time}</div>
                    <div className="text-[11px] text-[#717171]">{booking.duration}</div>
                  </div>

                  <span className="font-extrabold text-sm text-[#222222]">{booking.amount}</span>

                  <span
                    className={`text-[11px] font-extrabold px-3 py-1 rounded-full ${
                      booking.status === "Confirmed"
                        ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                        : "bg-amber-50 text-amber-800 border border-amber-200"
                    }`}
                  >
                    {booking.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Slot Guard System Status */}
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
            <h3 className="font-bold text-base text-[#222222]">Automated Shift Buffers</h3>
            <p className="text-xs text-[#717171] leading-relaxed">
              15-minute buffers are automatically appended after appointments for room turnover and staff reset.
            </p>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-[#DDDDDD] shadow-xs space-y-2">
            <div className="h-10 w-10 rounded-full bg-purple-50 text-purple-600 flex items-center justify-center">
              <Sparkles className="w-5 h-5 stroke-[2.5]" />
            </div>
            <h3 className="font-bold text-base text-[#222222]">Instant Payout Splits</h3>
            <p className="text-xs text-[#717171] leading-relaxed">
              Razorpay Route automated vendor transfers after completed appointments with platform commission deductions.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
