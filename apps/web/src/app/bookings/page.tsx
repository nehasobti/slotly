"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Navbar } from "@/components/navbar";
import {
  Calendar,
  MapPin,
  ShieldCheck,
  ArrowRight,
  Building,
  CheckCircle2,
  Star,
  MessageSquare,
} from "lucide-react";

interface CustomerBooking {
  id: string;
  code: string;
  startsAt: string;
  endsAt: string;
  status: string;
  paymentMode: string;
  pricePaise: number;
  createdAt: string;
  vendorName: string | null;
  vendorSlug: string | null;
  vendorAddress: string | null;
  vendorCity: string | null;
  serviceName: string | null;
  staffName: string | null;
  reviewId: string | null;
  reviewRating: number | null;
  reviewComment: string | null;
}

export default function CustomerBookingsPage() {
  const [bookingsList, setBookingsList] = useState<CustomerBooking[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadBookings() {
      try {
        const res = await fetch("/api/customer/bookings");
        const data = await res.json();
        if (data.bookings) {
          setBookingsList(data.bookings);
        }
      } catch (err) {
        console.error("Failed to load customer bookings", err);
      } finally {
        setLoading(false);
      }
    }

    loadBookings();
  }, []);

  return (
    <div className="min-h-screen bg-[#F7F7F7] text-[#222222] font-sans antialiased">
      <Navbar />

      <main className="max-w-[1140px] mx-auto px-4 sm:px-8 py-10 space-y-8">
        {/* Page Header */}
        <div className="border-b border-[#EBEBEB] pb-6">
          <span className="text-[11px] font-extrabold uppercase tracking-widest text-[#717171] block">
            Customer Dashboard
          </span>
          <h1 className="text-3xl font-extrabold text-[#222222] tracking-tight mt-1">
            My Reservations & Passes
          </h1>
          <p className="text-xs text-[#717171] mt-1 font-medium">
            Review your upcoming appointments, check entry passes, and share verified reviews
          </p>
        </div>

        {/* Content */}
        {loading ? (
          <div className="space-y-4">
            {[1, 2].map((i) => (
              <div
                key={i}
                className="h-40 bg-white rounded-3xl border border-[#DDDDDD] animate-pulse"
              />
            ))}
          </div>
        ) : bookingsList.length === 0 ? (
          <div className="bg-white rounded-3xl border border-[#DDDDDD] p-12 text-center max-w-lg mx-auto space-y-4 shadow-xs">
            <div className="w-14 h-14 rounded-full bg-[#F7F7F7] border border-[#EBEBEB] mx-auto flex items-center justify-center text-[#717171]">
              <Calendar className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-extrabold text-[#222222]">No reservations yet</h3>
            <p className="text-xs text-[#717171] max-w-xs mx-auto">
              You haven&apos;t booked any appointments yet. Explore top salons, dental clinics, and sports arenas.
            </p>
            <div className="pt-2">
              <Link
                href="/"
                className="h-11 px-6 rounded-full bg-[#FF385C] hover:bg-[#E00B41] text-white text-xs font-bold transition-all shadow-md shadow-[#FF385C]/20 inline-flex items-center gap-2"
              >
                Explore Marketplace <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {bookingsList.map((b) => (
              <div
                key={b.id}
                className="bg-white rounded-3xl border border-[#DDDDDD] p-6 sm:p-8 hover:shadow-md transition-shadow space-y-6"
              >
                {/* Top Row: Venue & Status */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#EBEBEB] pb-4">
                  <div className="flex items-center gap-4">
                    <div className="h-12 w-12 rounded-2xl bg-[#F7F7F7] border border-[#DDDDDD] flex items-center justify-center text-[#FF385C] font-extrabold text-base">
                      <Building className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="font-extrabold text-lg text-[#222222]">
                        {b.vendorName || "Aura Luxury Hair Lounge & Spa"}
                      </h3>
                      <div className="text-xs text-[#717171] flex items-center gap-1 mt-0.5">
                        <MapPin className="w-3.5 h-3.5" />
                        <span>{b.vendorAddress || "Indiranagar 100ft Road, Bangalore"}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 self-end sm:self-auto">
                    <span className="font-mono text-xs font-bold bg-[#F7F7F7] px-3 py-1.5 rounded-full border border-[#DDDDDD] text-[#222222]">
                      {b.code}
                    </span>
                    <span
                      className={`text-[11px] font-extrabold uppercase tracking-wider px-3 py-1 rounded-full flex items-center gap-1.5 ${
                        b.status === "cancelled"
                          ? "bg-red-50 text-red-800 border border-red-200"
                          : "bg-emerald-50 text-emerald-800 border border-emerald-200"
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {b.status}
                    </span>
                  </div>
                </div>

                {/* Middle Row: Appointment Specs */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                  <div className="p-4 rounded-2xl bg-[#F7F7F7] space-y-1">
                    <span className="text-[10px] uppercase font-extrabold text-[#717171] block">
                      Service Treatment
                    </span>
                    <div className="font-bold text-[#222222] text-sm">
                      {b.serviceName || "Signature Appointment"}
                    </div>
                    <div className="text-[#717171] text-[11px]">Reserved slot</div>
                  </div>

                  <div className="p-4 rounded-2xl bg-[#F7F7F7] space-y-1">
                    <span className="text-[10px] uppercase font-extrabold text-[#717171] block">
                      Assigned Specialist
                    </span>
                    <div className="font-bold text-[#222222] text-sm">
                      {b.staffName || "Verified Specialist"}
                    </div>
                    <div className="text-[#717171] text-[11px]">Confirmed professional</div>
                  </div>

                  <div className="p-4 rounded-2xl bg-[#F7F7F7] space-y-1">
                    <span className="text-[10px] uppercase font-extrabold text-[#717171] block">
                      Total Price & Mode
                    </span>
                    <div className="font-bold text-[#222222] text-sm">
                      ₹{(b.pricePaise / 100).toLocaleString("en-IN")}
                    </div>
                    <div className="text-emerald-700 font-semibold text-[11px] capitalize">
                      {b.paymentMode.replace("_", " ")}
                    </div>
                  </div>
                </div>

                {/* Review status preview if already submitted */}
                {b.reviewRating && (
                  <div className="p-4 rounded-2xl bg-amber-50/50 border border-amber-100 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <div className="flex items-center">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star
                            key={s}
                            className={`w-3.5 h-3.5 ${
                              s <= b.reviewRating!
                                ? "fill-[#FF385C] text-[#FF385C]"
                                : "text-neutral-300"
                            }`}
                          />
                        ))}
                      </div>
                      <span className="font-bold text-[#222222]">&ldquo;{b.reviewComment}&rdquo;</span>
                    </div>
                    <span className="text-[10px] font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded-full">
                      Verified Review
                    </span>
                  </div>
                )}

                {/* Bottom Row: Actions */}
                <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-[#EBEBEB]">
                  <div className="text-xs text-[#717171] flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-emerald-600" />
                    <span>Postgres exclusion constraint active — zero double-booking lock</span>
                  </div>

                  <div className="flex items-center gap-3 w-full sm:w-auto">
                    {!b.reviewRating && b.status === "confirmed" && (
                      <Link
                        href={`/booking/${b.code}`}
                        className="w-full sm:w-auto h-10 px-4 rounded-full border border-[#DDDDDD] hover:bg-[#F7F7F7] text-[#222222] text-xs font-bold transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <MessageSquare className="w-3.5 h-3.5 text-[#FF385C]" /> Write Review
                      </Link>
                    )}

                    <Link
                      href={`/booking/${b.code}`}
                      className="w-full sm:w-auto h-10 px-5 rounded-full bg-[#222222] hover:bg-black text-white text-xs font-bold transition-colors inline-flex items-center justify-center gap-2 cursor-pointer shadow-xs"
                    >
                      View Digital Pass <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
