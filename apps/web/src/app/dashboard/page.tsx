import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Calendar, Users, Briefcase, TrendingUp, LogOut } from "lucide-react";

export default function DashboardPage() {
  return (
    <div className="min-h-screen bg-slate-50">
      {/* Dashboard Header */}
      <header className="border-b border-slate-200 bg-white sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-lg bg-blue-600 flex items-center justify-center text-white font-bold text-lg">
                S
              </div>
              <span className="font-bold text-lg tracking-tight">Slotly Vendor</span>
            </Link>
          </div>

          <div className="flex items-center gap-3">
            <Link href="/dashboard/onboarding">
              <Button variant="outline" size="sm">
                Business Settings
              </Button>
            </Link>
            <Link href="/api/auth/sign-out">
              <Button variant="ghost" size="sm" className="gap-1.5">
                <LogOut className="w-4 h-4" />
                Sign Out
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Vendor Overview</h1>
          <p className="text-slate-500 text-sm">
            Monitor real-time bookings, manage staff rosters, and configure service availability.
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-slate-500">
                Today&apos;s Bookings
              </CardTitle>
              <Calendar className="w-4 h-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">12</div>
              <p className="text-xs text-slate-500 mt-1">4 pending, 8 confirmed</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-slate-500">
                Weekly Gross Revenue
              </CardTitle>
              <TrendingUp className="w-4 h-4 text-emerald-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">₹42,800</div>
              <p className="text-xs text-emerald-600 mt-1">+18% from last week</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-slate-500">Active Staff</CardTitle>
              <Users className="w-4 h-4 text-indigo-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">5</div>
              <p className="text-xs text-slate-500 mt-1">All shifts configured</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-slate-500">Live Services</CardTitle>
              <Briefcase className="w-4 h-4 text-violet-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">8</div>
              <p className="text-xs text-slate-500 mt-1">With automated buffer times</p>
            </CardContent>
          </Card>
        </div>

        {/* Action Modules */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Upcoming Schedule & Slots</CardTitle>
              <CardDescription>
                Exclusion-safe appointment slots automatically synced across all team members.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="rounded-lg border border-dashed border-slate-200 p-8 text-center text-sm text-slate-500">
                Live calendar view initializes in Week 2 with staff shift filters.
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Quick Configurations</CardTitle>
              <CardDescription>Policies and booking parameters</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="p-3 bg-slate-50 rounded-lg text-sm flex items-center justify-between">
                <span>Slot Interval</span>
                <span className="font-semibold">30 minutes</span>
              </div>
              <div className="p-3 bg-slate-50 rounded-lg text-sm flex items-center justify-between">
                <span>Min Notice</span>
                <span className="font-semibold">2 hours</span>
              </div>
              <div className="p-3 bg-slate-50 rounded-lg text-sm flex items-center justify-between">
                <span>Cancellation Free Window</span>
                <span className="font-semibold">24 hours</span>
              </div>
              <div className="p-3 bg-slate-50 rounded-lg text-sm flex items-center justify-between">
                <span>Postgres Guard</span>
                <span className="font-semibold text-emerald-600">Active (btree_gist)</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
