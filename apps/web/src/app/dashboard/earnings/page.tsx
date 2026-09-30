"use client";

import { useState, useEffect } from "react";
import { HostNavbar } from "@/components/host-navbar";
import {
  Download,
  CreditCard,
  TrendingUp,
  ShieldCheck,
  CheckCircle2,
  Calendar,
  FileSpreadsheet,
} from "lucide-react";

interface LedgerItem {
  id: string;
  referenceCode: string;
  date: string;
  service: string;
  specialist: string;
  paymentMode: string;
  grossRupees: number;
  commissionRupees: number;
  netRupees: number;
  status: string;
}

export default function EarningsPage() {
  const [loading, setLoading] = useState(true);
  const [vendorName, setVendorName] = useState("My Business");
  const [commissionPct, setCommissionPct] = useState("10.0%");
  const [kpis, setKpis] = useState({
    grossTotalPaise: 0,
    commissionTotalPaise: 0,
    netPayoutPaise: 0,
    confirmedCount: 0,
  });
  const [ledger, setLedger] = useState<LedgerItem[]>([]);

  useEffect(() => {
    async function loadEarnings() {
      try {
        const res = await fetch("/api/vendor/earnings");
        if (res.ok) {
          const data = await res.json();
          setVendorName(data.vendor.name);
          setCommissionPct(`${data.vendor.commissionPct}%`);
          setKpis(data.kpis);
          setLedger(data.ledger || []);
        }
      } catch (err) {
        console.error("Failed to load earnings:", err);
      } finally {
        setLoading(false);
      }
    }

    loadEarnings();
  }, []);

  function handleDownloadCSV() {
    if (ledger.length === 0) {
      alert("No transaction records available yet to export.");
      return;
    }

    const headers = [
      "Date",
      "Reference Code",
      "Service Treatment",
      "Assigned Specialist",
      "Payment Mode",
      "Gross Amount (INR)",
      "Marketplace Commission (INR)",
      "Net Host Payout (INR)",
      "Settlement Status",
    ];

    const rows = ledger.map((item) => [
      `"${item.date}"`,
      `"${item.referenceCode}"`,
      `"${item.service.replace(/"/g, '""')}"`,
      `"${item.specialist.replace(/"/g, '""')}"`,
      `"${item.paymentMode}"`,
      item.grossRupees.toFixed(2),
      item.commissionRupees.toFixed(2),
      item.netRupees.toFixed(2),
      `"${item.status}"`,
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute(
      "download",
      `Slotly_Earnings_Statement_${new Date().toISOString().slice(0, 10)}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  return (
    <div className="min-h-screen bg-[#F7F7F7] text-[#222222] font-sans antialiased">
      <HostNavbar />

      <main className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 py-10 space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#EBEBEB] pb-6">
          <div>
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#717171] block">
              Financial Accounting
            </span>
            <h1 className="text-3xl font-extrabold text-[#222222] tracking-tight mt-0.5">
              Earnings & Payouts Ledger
            </h1>
            <p className="text-xs text-[#717171] mt-1 font-medium">
              Real-time gross transaction breakdown, 10% platform commission deductions, and net payouts
            </p>
          </div>

          <button
            onClick={handleDownloadCSV}
            className="h-10 px-5 rounded-full border border-[#DDDDDD] bg-white hover:bg-[#F7F7F7] text-xs font-bold text-[#222222] transition-colors inline-flex items-center gap-2 shadow-xs cursor-pointer self-start sm:self-auto"
          >
            <Download className="w-3.5 h-3.5" /> Download Tax Statement (CSV)
          </button>
        </div>

        {/* Financial KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {/* Net Host Earnings */}
          <div className="bg-white p-6 rounded-3xl border border-[#DDDDDD] shadow-xs space-y-2">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#717171] block">
              Total Net Host Earnings
            </span>
            <div className="text-3xl font-extrabold text-[#222222]">
              {loading ? "..." : `₹${(kpis.netPayoutPaise / 100).toLocaleString("en-IN")}`}
            </div>
            <div className="text-xs text-emerald-700 font-semibold flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{kpis.confirmedCount} settled appointments</span>
            </div>
          </div>

          {/* Gross Booking Volume */}
          <div className="bg-white p-6 rounded-3xl border border-[#DDDDDD] shadow-xs space-y-2">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#717171] block">
              Gross Marketplace Volume (GMV)
            </span>
            <div className="text-3xl font-extrabold text-[#222222]">
              {loading ? "..." : `₹${(kpis.grossTotalPaise / 100).toLocaleString("en-IN")}`}
            </div>
            <div className="text-xs text-[#717171]">
              Total customer charges before commission
            </div>
          </div>

          {/* Platform Commission Rate */}
          <div className="bg-white p-6 rounded-3xl border border-[#DDDDDD] shadow-xs space-y-2">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#717171] block">
              Platform Commission Split
            </span>
            <div className="text-3xl font-extrabold text-[#222222]">
              {loading ? "..." : commissionPct}
            </div>
            <div className="text-xs text-[#717171] font-medium">
              ₹{(kpis.commissionTotalPaise / 100).toLocaleString("en-IN")} total platform fees deducted
            </div>
          </div>
        </div>

        {/* Itemized Payout Settlements Ledger */}
        <div className="bg-white rounded-3xl border border-[#DDDDDD] p-6 sm:p-8 space-y-6 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#EBEBEB] pb-4">
            <div>
              <h2 className="text-xl font-bold text-[#222222]">Itemized Transaction Records</h2>
              <p className="text-xs text-[#717171] mt-0.5">
                Every reservation audited with unique reference codes and payout accounting
              </p>
            </div>
            <span className="text-xs font-semibold text-[#717171] bg-[#F7F7F7] px-3.5 py-1 rounded-full self-start sm:self-auto">
              {ledger.length} {ledger.length === 1 ? "record" : "records"} recorded
            </span>
          </div>

          {loading ? (
            <div className="space-y-3 animate-pulse py-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-14 bg-[#F7F7F7] rounded-2xl" />
              ))}
            </div>
          ) : ledger.length === 0 ? (
            <div className="py-12 text-center max-w-sm mx-auto space-y-3">
              <div className="h-12 w-12 rounded-full bg-[#F7F7F7] border border-[#EBEBEB] mx-auto flex items-center justify-center text-[#717171]">
                <FileSpreadsheet className="w-6 h-6" />
              </div>
              <h3 className="text-base font-extrabold text-[#222222]">No financial records yet</h3>
              <p className="text-xs text-[#717171]">
                As soon as reservations are confirmed or paid via Razorpay, they will appear here with net payout calculations.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#EBEBEB] text-[#717171] uppercase text-[10px] font-extrabold tracking-wider">
                    <th className="py-3 px-3">Date & Code</th>
                    <th className="py-3 px-3">Service & Specialist</th>
                    <th className="py-3 px-3">Payment Mode</th>
                    <th className="py-3 px-3 text-right">Gross Total</th>
                    <th className="py-3 px-3 text-right">Platform Fee (10%)</th>
                    <th className="py-3 px-3 text-right">Net Payout</th>
                    <th className="py-3 px-3 text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F7F7F7]">
                  {ledger.map((item) => (
                    <tr key={item.id} className="hover:bg-[#F7F7F7] transition-colors">
                      <td className="py-3.5 px-3">
                        <div className="font-extrabold text-[#222222]">{item.date}</div>
                        <div className="font-mono text-[10px] text-[#717171]">{item.referenceCode}</div>
                      </td>

                      <td className="py-3.5 px-3">
                        <div className="font-bold text-[#222222]">{item.service}</div>
                        <div className="text-[11px] text-[#717171]">{item.specialist}</div>
                      </td>

                      <td className="py-3.5 px-3">
                        <span className="font-semibold text-[#222222] bg-[#F7F7F7] px-2 py-0.5 rounded-md border border-[#DDDDDD] text-[11px]">
                          {item.paymentMode}
                        </span>
                      </td>

                      <td className="py-3.5 px-3 text-right font-semibold text-[#717171]">
                        ₹{item.grossRupees.toLocaleString("en-IN")}
                      </td>

                      <td className="py-3.5 px-3 text-right text-rose-600 font-semibold">
                        -₹{item.commissionRupees.toLocaleString("en-IN")}
                      </td>

                      <td className="py-3.5 px-3 text-right font-extrabold text-[#222222]">
                        ₹{item.netRupees.toLocaleString("en-IN")}
                      </td>

                      <td className="py-3.5 px-3 text-center">
                        <span
                          className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full uppercase tracking-wider ${
                            item.status === "Settled"
                              ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                              : item.status === "Cancelled"
                              ? "bg-red-50 text-red-800 border border-red-200"
                              : "bg-amber-50 text-amber-800 border border-amber-200"
                          }`}
                        >
                          {item.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Audit Compliance Footer */}
        <div className="p-6 rounded-3xl bg-white border border-[#DDDDDD] flex items-center justify-between text-xs text-[#717171]">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>Automated marketplace commission compliance adhering to Indian GST and TDS guidelines.</span>
          </div>
          <div className="font-bold text-[#222222]">
            Slotly Finance Engine v1.0
          </div>
        </div>
      </main>
    </div>
  );
}
