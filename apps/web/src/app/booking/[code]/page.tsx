"use client";

import { use } from "react";
import Link from "next/link";
import { Navbar } from "@/components/navbar";
import {
  CheckCircle2,
  Calendar,
  User,
  ShieldCheck,
  ArrowRight,
  Building,
} from "lucide-react";

export default function BookingConfirmationPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const resolvedParams = use(params);
  const code = resolvedParams.code || "SLOT-98421";

  return (
    <div className="min-h-screen bg-[#F7F7F7] text-[#222222] font-sans antialiased">
      <Navbar />

      <main className="max-w-2xl mx-auto px-4 sm:px-6 py-12 space-y-8">
        {/* Success Card Header */}
        <div className="bg-white rounded-3xl border border-[#DDDDDD] p-8 text-center shadow-xs space-y-4">
          <div className="h-16 w-16 rounded-full bg-emerald-50 text-emerald-600 mx-auto flex items-center justify-center shadow-xs">
            <CheckCircle2 className="w-9 h-9 stroke-[2.5]" />
          </div>

          <div>
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#717171] block">
              Reservation Pass
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#222222] mt-1">
              You&apos;re all set!
            </h1>
            <p className="text-xs text-[#717171] mt-1">
              A confirmation email and SMS with appointment directions has been sent.
            </p>
          </div>

          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#F7F7F7] border border-[#DDDDDD] font-mono text-xs font-bold text-[#222222]">
            <span>Code:</span>
            <span className="text-[#FF385C]">{code}</span>
          </div>
        </div>

        {/* Appointment Details Card */}
        <div className="bg-white rounded-3xl border border-[#DDDDDD] p-6 sm:p-8 space-y-6 shadow-xs">
          <h2 className="font-extrabold text-base text-[#222222] border-b border-[#EBEBEB] pb-4">
            Appointment Breakdown
          </h2>

          <div className="space-y-4 text-xs">
            <div className="flex items-start justify-between py-2 border-b border-[#F7F7F7]">
              <span className="text-[#717171] font-medium flex items-center gap-2">
                <Building className="w-4 h-4 text-[#717171]" /> Business & Venue
              </span>
              <div className="text-right">
                <span className="font-bold text-[#222222] block">
                  Aura Luxury Hair Lounge & Spa
                </span>
                <span className="text-[#717171] text-[11px]">Indiranagar 100ft Road, Bangalore</span>
              </div>
            </div>

            <div className="flex items-start justify-between py-2 border-b border-[#F7F7F7]">
              <span className="text-[#717171] font-medium flex items-center gap-2">
                <Calendar className="w-4 h-4 text-[#717171]" /> Date & Time Slot
              </span>
              <span className="font-bold text-[#222222]">Today, Oct 1 • 10:00 AM (45 mins)</span>
            </div>

            <div className="flex items-start justify-between py-2 border-b border-[#F7F7F7]">
              <span className="text-[#717171] font-medium flex items-center gap-2">
                <User className="w-4 h-4 text-[#717171]" /> Assigned Specialist
              </span>
              <span className="font-bold text-[#222222]">Alex Rivera (Master Stylist)</span>
            </div>

            <div className="flex items-start justify-between py-2 border-b border-[#F7F7F7]">
              <span className="text-[#717171] font-medium flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-600" /> Slot Concurrency
              </span>
              <span className="text-emerald-800 font-bold bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                Postgres exclusion lock confirmed
              </span>
            </div>

            <div className="flex items-start justify-between py-3 pt-4 border-t border-[#EBEBEB] text-sm">
              <span className="font-extrabold text-[#222222]">Total Due</span>
              <span className="font-extrabold text-[#222222]">₹499 (Pay at Venue)</span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="pt-2 flex flex-col sm:flex-row items-center gap-3">
            <Link
              href="/"
              className="w-full sm:flex-1 h-12 rounded-xl bg-[#222222] hover:bg-black text-white text-xs font-bold transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-xs"
            >
              Explore More Services <ArrowRight className="w-3.5 h-3.5" />
            </Link>

            <Link
              href="/dashboard"
              className="w-full sm:w-auto h-12 px-6 rounded-xl border border-[#DDDDDD] hover:bg-[#F7F7F7] text-[#222222] text-xs font-bold transition-colors flex items-center justify-center cursor-pointer"
            >
              Vendor Dashboard
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
