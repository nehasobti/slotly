"use client";

import { HostNavbar } from "@/components/host-navbar";
import {
  IndianRupee,
  TrendingUp,
  Download,
  ShieldCheck,
  ArrowUpRight,
  Sparkles,
} from "lucide-react";

export default function EarningsPage() {
  const payouts = [
    {
      id: "PO-98124",
      date: "Oct 1, 2026",
      gross: "₹18,400",
      commission: "₹1,840",
      net: "₹16,560",
      status: "Processing",
    },
    {
      id: "PO-97451",
      date: "Sep 24, 2026",
      gross: "₹24,500",
      commission: "₹2,450",
      net: "₹22,050",
      status: "Settled",
    },
    {
      id: "PO-96890",
      date: "Sep 17, 2026",
      gross: "₹21,200",
      commission: "₹2,120",
      net: "₹19,080",
      status: "Settled",
    },
    {
      id: "PO-96102",
      date: "Sep 10, 2026",
      gross: "₹20,400",
      commission: "₹2,040",
      net: "₹18,360",
      status: "Settled",
    },
  ];

  return (
    <div className="min-h-screen bg-[#F7F7F7] text-[#222222] font-sans antialiased">
      <HostNavbar />

      <main className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 py-10 space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-[#222222] tracking-tight">
              Earnings & Payouts
            </h1>
            <p className="text-xs text-[#717171] mt-1 font-medium">
              Razorpay Route automated transfers and marketplace commission accounting
            </p>
          </div>

          <button className="h-10 px-5 rounded-full border border-[#DDDDDD] bg-white hover:bg-[#F7F7F7] text-xs font-bold text-[#222222] transition-colors inline-flex items-center gap-2 shadow-xs cursor-pointer">
            <Download className="w-3.5 h-3.5" /> Download Tax Statement
          </button>
        </div>

        {/* Financial KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-3xl border border-[#DDDDDD] shadow-xs space-y-2">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#717171] block">
              Pending Next Payout
            </span>
            <div className="text-3xl font-extrabold text-[#222222]">₹16,560</div>
            <div className="text-xs text-emerald-700 font-semibold flex items-center gap-1">
              <span>●</span> Scheduled for Friday settlement
            </div>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-[#DDDDDD] shadow-xs space-y-2">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#717171] block">
              Total Net Settled (30d)
            </span>
            <div className="text-3xl font-extrabold text-[#222222]">₹76,050</div>
            <div className="text-xs text-emerald-700 font-semibold flex items-center gap-1">
              <span>↑</span> Direct NEFT transfer to linked bank
            </div>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-[#DDDDDD] shadow-xs space-y-2">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#717171] block">
              Platform Commission Rate
            </span>
            <div className="text-3xl font-extrabold text-[#222222]">10.0%</div>
            <div className="text-xs text-[#717171] font-medium">
              Calculated on gross booking revenue
            </div>
          </div>
        </div>

        {/* Payout History Ledger */}
        <div className="bg-white rounded-3xl border border-[#DDDDDD] p-6 sm:p-8 space-y-6 shadow-xs">
          <div className="flex items-center justify-between border-b border-[#EBEBEB] pb-4">
            <div>
              <h2 className="text-xl font-bold text-[#222222]">Payout Settlements</h2>
              <p className="text-xs text-[#717171] mt-0.5">
                Automated weekly vendor disbursements via Razorpay Route
              </p>
            </div>
            <span className="text-xs font-semibold text-emerald-800 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
              Active Bank Account Connected
            </span>
          </div>

          <div className="divide-y divide-[#EBEBEB]">
            {payouts.map((p) => (
              <div
                key={p.id}
                className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div>
                  <div className="font-bold text-sm text-[#222222]">{p.id}</div>
                  <div className="text-xs text-[#717171]">{p.date} • Direct Bank Transfer</div>
                </div>

                <div className="flex items-center gap-6 justify-between sm:justify-end">
                  <div className="text-right">
                    <div className="text-[11px] text-[#717171]">Gross: {p.gross}</div>
                    <div className="text-[11px] text-red-600">Fee (10%): -{p.commission}</div>
                  </div>

                  <div className="text-right">
                    <div className="font-extrabold text-base text-[#222222]">{p.net}</div>
                    <div className="text-[10px] text-[#717171] font-medium">Net Payout</div>
                  </div>

                  <span
                    className={`text-[10px] font-extrabold px-3 py-1 rounded-full ${
                      p.status === "Settled"
                        ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                        : "bg-blue-50 text-blue-800 border border-blue-200"
                    }`}
                  >
                    {p.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
