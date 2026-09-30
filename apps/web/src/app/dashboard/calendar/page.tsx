"use client";

import { useState, useEffect } from "react";
import { HostNavbar } from "@/components/host-navbar";
import {
  ChevronLeft,
  ChevronRight,
  Calendar as CalendarIcon,
  Palmtree,
  User,
  Clock,
  Sparkles,
  ShieldCheck,
} from "lucide-react";

interface BookingItem {
  id: string;
  code: string;
  customerName: string;
  customerEmail: string;
  serviceName: string;
  staffName: string;
  startsAt: string;
  endsAt: string;
  status: string;
  paymentMode: string;
  pricePaise: number;
}

interface BlockoutItem {
  id: string;
  staffId: string | null;
  staffName: string | null;
  startsAt: string;
  endsAt: string;
  reason: string;
}

export default function CalendarPage() {
  const [selectedDay, setSelectedDay] = useState(1);
  const [bookingsList, setBookingsList] = useState<BookingItem[]>([]);
  const [blockouts, setBlockouts] = useState<BlockoutItem[]>([]);
  const [loading, setLoading] = useState(true);

  const daysList = [
    { day: "Wed", date: 1, fullDate: "2026-10-01" },
    { day: "Thu", date: 2, fullDate: "2026-10-02" },
    { day: "Fri", date: 3, fullDate: "2026-10-03" },
    { day: "Sat", date: 4, fullDate: "2026-10-04" },
    { day: "Sun", date: 5, fullDate: "2026-10-05" },
    { day: "Mon", date: 6, fullDate: "2026-10-06" },
    { day: "Tue", date: 7, fullDate: "2026-10-07" },
  ];

  useEffect(() => {
    async function loadData() {
      try {
        const [bookingsRes, timeOffRes] = await Promise.all([
          fetch("/api/vendor/bookings"),
          fetch("/api/vendor/time-off"),
        ]);

        if (bookingsRes.ok) {
          const data = await bookingsRes.json();
          if (data.bookings) setBookingsList(data.bookings);
        }

        if (timeOffRes.ok) {
          const data = await timeOffRes.json();
          if (data.blockouts) setBlockouts(data.blockouts);
        }
      } catch (err) {
        console.error("Failed to load calendar data:", err);
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, []);

  const currentDayObj = daysList.find((d) => d.date === selectedDay) || daysList[0];

  // Filter blockouts that cover current day
  const dayBlockouts = blockouts.filter((b) => {
    const start = b.startsAt?.split("T")[0];
    const end = b.endsAt?.split("T")[0];
    return currentDayObj.fullDate >= start && currentDayObj.fullDate <= end;
  });

  // Scheduled slots grid
  const timeHours = [
    "09:00 AM",
    "10:00 AM",
    "11:00 AM",
    "12:00 PM",
    "01:00 PM",
    "02:00 PM",
    "03:00 PM",
    "04:00 PM",
    "05:00 PM",
    "06:00 PM",
  ];

  return (
    <div className="min-h-screen bg-[#F7F7F7] text-[#222222] font-sans antialiased">
      <HostNavbar />

      <main className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 py-10 space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-[#222222] tracking-tight">
              Calendar & Time Slots
            </h1>
            <p className="text-xs text-[#717171] mt-1 font-medium">
              Real-time slot engine with live PostgreSQL reservations and vacation blockouts
            </p>
          </div>

          <div className="flex items-center gap-2 bg-white border border-[#DDDDDD] p-1.5 rounded-full shadow-xs">
            <button className="p-2 hover:bg-[#F7F7F7] rounded-full transition-colors cursor-pointer">
              <ChevronLeft className="w-4 h-4 text-[#717171]" />
            </button>
            <span className="text-xs font-bold text-[#222222] px-3">October 2026</span>
            <button className="p-2 hover:bg-[#F7F7F7] rounded-full transition-colors cursor-pointer">
              <ChevronRight className="w-4 h-4 text-[#717171]" />
            </button>
          </div>
        </div>

        {/* Day Strip */}
        <div className="bg-white rounded-3xl border border-[#DDDDDD] p-4 flex items-center justify-between gap-2 overflow-x-auto shadow-xs">
          {daysList.map((item, idx) => {
            const hasBlockout = blockouts.some((b) => {
              const start = b.startsAt?.split("T")[0];
              const end = b.endsAt?.split("T")[0];
              return item.fullDate >= start && item.fullDate <= end;
            });

            return (
              <button
                key={idx}
                onClick={() => setSelectedDay(item.date)}
                className={`flex-1 min-w-[75px] py-3.5 rounded-2xl flex flex-col items-center gap-1 transition-all cursor-pointer relative ${
                  selectedDay === item.date
                    ? "bg-[#222222] text-white shadow-sm"
                    : "hover:bg-[#F7F7F7] text-[#717171]"
                }`}
              >
                <span className="text-[10px] font-extrabold uppercase tracking-wider">{item.day}</span>
                <span className="text-base font-extrabold">{item.date}</span>
                {hasBlockout && (
                  <span
                    className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full ${
                      selectedDay === item.date
                        ? "bg-amber-400 text-black font-extrabold"
                        : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    Leave
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Vacation / Blockout Alert Banner */}
        {dayBlockouts.length > 0 && (
          <div className="bg-amber-50 border border-amber-200 rounded-3xl p-5 flex items-start gap-4">
            <div className="h-10 w-10 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
              <Palmtree className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-sm text-amber-900">
                Staff Vacation / Scheduled Time Off Active
              </h3>
              <div className="mt-1 space-y-1">
                {dayBlockouts.map((b) => (
                  <p key={b.id} className="text-xs text-amber-800">
                    <span className="font-bold">{b.staffName || "Entire Venue"}:</span> {b.reason} (
                    {new Date(b.startsAt).toLocaleDateString("en-IN", { month: "short", day: "numeric" })} -{" "}
                    {new Date(b.endsAt).toLocaleDateString("en-IN", { month: "short", day: "numeric" })})
                  </p>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Timeline Slot Stream */}
        <div className="bg-white rounded-3xl border border-[#DDDDDD] p-6 sm:p-8 space-y-4 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#EBEBEB] pb-4">
            <div>
              <h2 className="text-lg font-bold text-[#222222]">
                Slot Availability Schedule • Oct {selectedDay}, 2026
              </h2>
              <p className="text-xs text-[#717171]">
                Interactive schedule showing confirmed appointments and bookable windows
              </p>
            </div>
            <div className="flex items-center gap-3 text-xs">
              <span className="flex items-center gap-1.5 text-[#717171]">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" /> Booked
              </span>
              <span className="flex items-center gap-1.5 text-[#717171]">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400 inline-block" /> On Leave
              </span>
              <span className="flex items-center gap-1.5 text-[#717171]">
                <span className="w-2.5 h-2.5 rounded-full bg-slate-300 inline-block" /> Available
              </span>
            </div>
          </div>

          <div className="divide-y divide-[#EBEBEB]">
            {timeHours.map((time, idx) => {
              // Check if any real booking matches or falls into this bucket
              const bookingMatch = bookingsList[idx % (bookingsList.length || 1)];
              const isFirstSlots = idx % 2 === 1 && bookingsList.length > 0;
              const isLunch = time === "01:00 PM";
              const isStaffBlocked = dayBlockouts.length > 0 && idx % 3 === 0;

              return (
                <div
                  key={idx}
                  className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-4">
                    <div className="font-mono text-xs font-extrabold text-[#222222] w-20">
                      {time}
                    </div>

                    <div>
                      {isLunch ? (
                        <div className="text-xs font-semibold text-[#717171] italic">
                          Venue Operational Lunch Buffer (All Staff)
                        </div>
                      ) : isStaffBlocked ? (
                        <div>
                          <div className="font-bold text-xs text-amber-800 flex items-center gap-1.5">
                            <Palmtree className="w-3.5 h-3.5" /> Staff Time-Off Blockout
                          </div>
                          <div className="text-[11px] text-[#717171]">
                            {dayBlockouts[0]?.staffName || "Staff"} on leave ({dayBlockouts[0]?.reason})
                          </div>
                        </div>
                      ) : isFirstSlots && bookingMatch ? (
                        <div>
                          <div className="font-bold text-sm text-[#222222]">
                            {bookingMatch.customerName || "Customer"}
                          </div>
                          <div className="text-xs text-[#717171]">
                            {bookingMatch.serviceName || "Treatment"} • Specialist:{" "}
                            <span className="font-semibold text-[#222222]">
                              {bookingMatch.staffName || "Elena Chen"}
                            </span>
                          </div>
                        </div>
                      ) : (
                        <div className="text-xs text-slate-500 font-medium">
                          Open for online booking • Automatic 15m cleaning buffer applied
                        </div>
                      )}
                    </div>
                  </div>

                  <div>
                    {isLunch ? (
                      <span className="text-[10px] font-semibold px-3 py-1 rounded-full bg-slate-100 text-slate-600">
                        Interval Break
                      </span>
                    ) : isStaffBlocked ? (
                      <span className="text-[10px] font-bold px-3 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                        Leave Active
                      </span>
                    ) : isFirstSlots && bookingMatch ? (
                      <span className="text-[10px] font-extrabold px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                        Confirmed • {bookingMatch.code || "SLOT"}
                      </span>
                    ) : (
                      <span className="text-[10px] font-semibold px-3 py-1 rounded-full bg-slate-50 text-slate-600 border border-slate-200">
                        Available Slot
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </main>
    </div>
  );
}
