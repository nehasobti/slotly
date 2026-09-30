import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Calendar, ShieldCheck, Zap, Sparkles, Building2, User, ArrowRight } from "lucide-react";

export default function HomePage() {
  return (
    <div className="flex flex-col min-h-screen">
      {/* Navigation */}
      <header className="border-b border-slate-200 bg-white/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-lg bg-blue-600 flex items-center justify-center text-white font-bold text-xl shadow-md">
              S
            </div>
            <span className="font-extrabold text-xl tracking-tight bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
              Slotly
            </span>
          </div>

          <div className="flex items-center gap-3">
            <Link href="/login">
              <Button variant="ghost">Sign In</Button>
            </Link>
            <Link href="/register">
              <Button>Get Started</Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1">
        <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto text-center space-y-6">
          <Badge variant="secondary" className="px-3 py-1 text-sm font-medium gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-blue-600" />
            Next-Gen Multi-Vendor Booking Marketplace
          </Badge>

          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-slate-900 leading-[1.1]">
            Book any local service, <br />
            <span className="bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 bg-clip-text text-transparent">
              zero double-bookings.
            </span>
          </h1>

          <p className="text-lg sm:text-xl text-slate-600 max-w-2xl mx-auto">
            Salons, clinics, tutors, and turf grounds take online bookings with automated slot
            generation, PostgreSQL exclusion locks, and instant payouts.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
            <Link href="/register">
              <Button size="lg" className="gap-2 shadow-lg shadow-blue-500/20">
                Explore Marketplace <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
            <Link href="/login">
              <Button size="lg" variant="outline">
                Vendor Portal
              </Button>
            </Link>
          </div>
        </section>

        {/* Feature Cards */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="border-slate-200 shadow-sm hover:shadow transition-shadow">
            <CardHeader>
              <div className="h-10 w-10 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center mb-2">
                <Calendar className="w-5 h-5" />
              </div>
              <CardTitle>Precise Slot Generation</CardTitle>
              <CardDescription>
                Real-time computation accounting for staff working hours, buffers, break times, and
                timezone offsets.
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="border-slate-200 shadow-sm hover:shadow transition-shadow">
            <CardHeader>
              <div className="h-10 w-10 rounded-lg bg-emerald-100 text-emerald-600 flex items-center justify-center mb-2">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <CardTitle>PostgreSQL Exclusion Locks</CardTitle>
              <CardDescription>
                Guaranteed concurrency safety using btree_gist GiST exclusion constraints directly
                in PostgreSQL.
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="border-slate-200 shadow-sm hover:shadow transition-shadow">
            <CardHeader>
              <div className="h-10 w-10 rounded-lg bg-indigo-100 text-indigo-600 flex items-center justify-center mb-2">
                <Zap className="w-5 h-5" />
              </div>
              <CardTitle>Multi-Tenant Organizations</CardTitle>
              <CardDescription>
                Full RBAC for customer, vendor owner, staff members, and platform admins powered by
                Better Auth.
              </CardDescription>
            </CardHeader>
          </Card>
        </section>

        {/* Quick Portal Switcher */}
        <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="p-8 rounded-2xl bg-white border border-slate-200 shadow-sm">
            <h2 className="text-xl font-bold mb-4 text-center">Fast-Track Navigation</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Link href="/dashboard" className="block">
                <div className="p-4 rounded-xl border border-slate-200 hover:border-blue-500 hover:bg-blue-50/50 transition-all flex items-center gap-3">
                  <Building2 className="w-6 h-6 text-blue-600" />
                  <div>
                    <div className="font-semibold text-sm">Vendor Dashboard</div>
                    <div className="text-xs text-slate-500">
                      Manage services, staff, calendar & slots
                    </div>
                  </div>
                </div>
              </Link>

              <Link href="/admin" className="block">
                <div className="p-4 rounded-xl border border-slate-200 hover:border-purple-500 hover:bg-purple-50/50 transition-all flex items-center gap-3">
                  <User className="w-6 h-6 text-purple-600" />
                  <div>
                    <div className="font-semibold text-sm">Platform Admin</div>
                    <div className="text-xs text-slate-500">
                      Approvals, commission overrides & audit logs
                    </div>
                  </div>
                </div>
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 py-6 text-center text-sm text-slate-500 bg-white">
        © 2026 Slotly. Built for scale, speed, and reliability.
      </footer>
    </div>
  );
}
