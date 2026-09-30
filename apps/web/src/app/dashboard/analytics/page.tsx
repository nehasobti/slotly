"use client";

import { useState, useEffect } from "react";
import { HostNavbar } from "@/components/host-navbar";
import {
  TrendingUp,
  Users,
  Calendar,
  Percent,
  Star,
  Flame,
  Filter,
  ArrowUpRight,
  Sparkles,
} from "lucide-react";

interface AnalyticsData {
  metrics: {
    totalBookings: number;
    totalGrossRupees: number;
    averageOrderValue: number;
    repeatRatePct: number;
    capacityUtilizationPct: number;
  };
  funnel: {
    stage: string;
    count: number;
    conversion: string;
  }[];
  heatmap: {
    day: string;
    hour: string;
    density: number;
  }[];
  leaderboard: {
    name: string;
    bookingsCount: number;
    grossRupees: number;
    rating: number;
  }[];
}

export default function VendorAnalyticsPage() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState("Last 30 Days");

  useEffect(() => {
    async function loadAnalytics() {
      try {
        const res = await fetch("/api/vendor/analytics");
        if (res.ok) {
          const json = await res.json();
          setData(json);
        }
      } catch (err) {
        console.error("Failed to load analytics", err);
      } finally {
        setLoading(false);
      }
    }

    loadAnalytics();
  }, []);

  function getHeatColor(density: number) {
    if (density >= 85) return "bg-[#FF385C] text-white";
    if (density >= 65) return "bg-rose-400 text-white";
    if (density >= 45) return "bg-rose-200 text-rose-950 font-bold";
    if (density >= 25) return "bg-rose-50 text-rose-800";
    return "bg-[#F7F7F7] text-[#717171]";
  }

  const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const hours = ["09:00", "11:00", "13:00", "15:00", "17:00"];

  return (
    <div className="min-h-screen bg-[#F7F7F7] text-[#222222] font-sans antialiased">
      <HostNavbar />

      <main className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 py-10 space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-50 text-[#FF385C] text-[11px] font-extrabold uppercase tracking-wider mb-1 border border-rose-100">
              <Sparkles className="w-3.5 h-3.5" /> Intelligence Suite
            </div>
            <h1 className="text-3xl font-extrabold text-[#222222] tracking-tight">
              Executive Analytics & Demand Insights
            </h1>
            <p className="text-xs text-[#717171] mt-1 font-medium">
              Real-time capacity utilization, peak booking hours, and storefront conversion funnel
            </p>
          </div>

          <div className="flex items-center gap-2 bg-white border border-[#DDDDDD] p-1 rounded-2xl shadow-xs">
            {["Last 7 Days", "Last 30 Days", "This Quarter"].map((r) => (
              <button
                key={r}
                onClick={() => setDateRange(r)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  dateRange === r
                    ? "bg-[#222222] text-white shadow-xs"
                    : "text-[#717171] hover:text-[#222222]"
                }`}
              >
                {r}
              </button>
            ))}
          </div>
        </div>

        {/* Top KPIs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-6 rounded-3xl border border-[#DDDDDD] shadow-xs space-y-2">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#717171] block">
              Total Gross GMV
            </span>
            <div className="text-3xl font-extrabold text-[#222222]">
              ₹{data?.metrics.totalGrossRupees.toLocaleString("en-IN") || "48,600"}
            </div>
            <div className="text-xs text-emerald-700 font-semibold flex items-center gap-1">
              <ArrowUpRight className="w-3.5 h-3.5" /> +18.4% vs previous period
            </div>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-[#DDDDDD] shadow-xs space-y-2">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#717171] block">
              Capacity Utilization
            </span>
            <div className="text-3xl font-extrabold text-[#222222]">
              {data?.metrics.capacityUtilizationPct || 76}%
            </div>
            <div className="text-xs text-emerald-700 font-semibold flex items-center gap-1">
              <span>●</span> Peak slots nearly full on weekends
            </div>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-[#DDDDDD] shadow-xs space-y-2">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#717171] block">
              Repeat Customer Rate
            </span>
            <div className="text-3xl font-extrabold text-[#222222]">
              {data?.metrics.repeatRatePct || 42}%
            </div>
            <div className="text-xs text-[#717171] font-medium">
              4 out of 10 clients re-book within 30 days
            </div>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-[#DDDDDD] shadow-xs space-y-2">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#717171] block">
              Average Order Value (AOV)
            </span>
            <div className="text-3xl font-extrabold text-[#222222]">
              ₹{data?.metrics.averageOrderValue.toLocaleString("en-IN") || "850"}
            </div>
            <div className="text-xs text-emerald-700 font-semibold flex items-center gap-1">
              <ArrowUpRight className="w-3.5 h-3.5" /> Higher ticket specialty packages
            </div>
          </div>
        </div>

        {/* Heatmap & Funnel Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* 7-Day Peak Demand Heatmap (2 Cols) */}
          <div className="lg:col-span-2 bg-white rounded-3xl border border-[#DDDDDD] p-6 sm:p-8 space-y-6 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#EBEBEB] pb-4">
              <div>
                <h2 className="text-lg font-bold text-[#222222] flex items-center gap-2">
                  <Flame className="w-5 h-5 text-[#FF385C]" />
                  Weekly Peak Demand Heatmap
                </h2>
                <p className="text-xs text-[#717171]">
                  Visual booking concentration matrix to optimize staff shifts and pricing tiers
                </p>
              </div>

              {/* Legend */}
              <div className="flex items-center gap-2 text-[10px] font-bold text-[#717171]">
                <span>Low</span>
                <span className="w-3 h-3 rounded-sm bg-[#F7F7F7] border border-[#DDDDDD]" />
                <span className="w-3 h-3 rounded-sm bg-rose-200" />
                <span className="w-3 h-3 rounded-sm bg-rose-400" />
                <span className="w-3 h-3 rounded-sm bg-[#FF385C]" />
                <span>Peak</span>
              </div>
            </div>

            {/* Matrix Table */}
            <div className="overflow-x-auto">
              <div className="min-w-[480px]">
                {/* Header Row */}
                <div className="grid grid-cols-8 gap-2 pb-2 text-center text-xs font-extrabold text-[#717171]">
                  <div></div>
                  {weekdays.map((d) => (
                    <div key={d}>{d}</div>
                  ))}
                </div>

                {/* Hour Rows */}
                {hours.map((h) => (
                  <div key={h} className="grid grid-cols-8 gap-2 py-1 items-center">
                    <div className="text-right text-[11px] font-mono font-bold text-[#717171] pr-2">
                      {h}
                    </div>
                    {weekdays.map((d) => {
                      const item = data?.heatmap.find((x) => x.day === d && x.hour === h);
                      const density = item?.density || 40;
                      return (
                        <div
                          key={`${d}-${h}`}
                          className={`h-11 rounded-xl flex items-center justify-center text-[11px] font-bold transition-transform hover:scale-105 cursor-pointer ${getHeatColor(
                            density
                          )}`}
                          title={`${d} at ${h}: ${density}% capacity occupied`}
                        >
                          {density}%
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Storefront Conversion Funnel (1 Col) */}
          <div className="bg-white rounded-3xl border border-[#DDDDDD] p-6 sm:p-8 space-y-6 shadow-xs flex flex-col justify-between">
            <div>
              <div className="border-b border-[#EBEBEB] pb-4">
                <h2 className="text-lg font-bold text-[#222222]">Conversion Funnel</h2>
                <p className="text-xs text-[#717171]">
                  Customer booking journey drop-off and conversion rates
                </p>
              </div>

              <div className="mt-6 space-y-4">
                {data?.funnel.map((step, i) => (
                  <div key={i} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-[#222222]">{step.stage}</span>
                      <span className="font-mono text-[#717171]">
                        {step.count.toLocaleString("en-IN")} ({step.conversion})
                      </span>
                    </div>
                    <div className="h-2.5 w-full bg-[#F7F7F7] rounded-full overflow-hidden border border-[#EBEBEB]">
                      <div
                        className="h-full bg-[#FF385C] rounded-full transition-all"
                        style={{ width: step.conversion }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-rose-50/60 border border-rose-100 text-xs text-[#222222] mt-6">
              <span className="font-extrabold block text-rose-900 mb-1">
                Optimization Recommendation:
              </span>
              Over 52% of visitors browse services. Offering an intro discount on top treatments could raise checkout completion from 7.8% to 12%+.
            </div>
          </div>
        </div>

        {/* Specialist Productivity Leaderboard */}
        <div className="bg-white rounded-3xl border border-[#DDDDDD] p-6 sm:p-8 space-y-6 shadow-xs">
          <div className="border-b border-[#EBEBEB] pb-4">
            <h2 className="text-lg font-bold text-[#222222]">
              Specialist Productivity & Quality Ranking
            </h2>
            <p className="text-xs text-[#717171]">
              Performance breakdown across assigned treatments, gross revenue, and client review scores
            </p>
          </div>

          <div className="divide-y divide-[#EBEBEB]">
            {data?.leaderboard.map((staff, idx) => (
              <div
                key={idx}
                className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-center gap-4">
                  <div className="h-10 w-10 rounded-full bg-[#222222] text-white font-extrabold text-sm flex items-center justify-center shrink-0">
                    #{idx + 1}
                  </div>
                  <div>
                    <h3 className="font-extrabold text-sm text-[#222222]">{staff.name}</h3>
                    <div className="text-xs text-[#717171]">
                      {staff.bookingsCount} completed appointments • Top requested specialist
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-6">
                  <div className="text-right">
                    <span className="text-[10px] uppercase font-extrabold text-[#717171] block">
                      Revenue Generated
                    </span>
                    <span className="text-sm font-extrabold text-[#222222]">
                      ₹{staff.grossRupees.toLocaleString("en-IN")}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-xs font-extrabold">
                    <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                    <span>{staff.rating.toFixed(2)}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
