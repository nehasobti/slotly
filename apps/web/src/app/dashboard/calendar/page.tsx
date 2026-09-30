"use client";

import { useState } from "react";
import { HostNavbar } from "@/components/host-navbar";
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Clock,
  User,
  ShieldCheck,
  CheckCircle2,
} from "lucide-react";

export default function CalendarPage() {
  const [selectedDay, setSelectedDay] = useState(1);

  const mockSlots = [
    { time: "09:00 AM", status: "open", staff: "Alex Rivera", service: null },
    {
      time: "10:00 AM",
      status: "booked",
      staff: "Alex Rivera",
      customer: "Ananya Sharma",
      service: "Classic Haircut & Styling",
      duration: "45m + 15m buffer",
    },
    {
      time: "11:30 AM",
      status: "booked",
      staff: "Elena Chen",
      customer: "Rahul Verma",
      service: "Deep Tissue Massage",
      duration: "45m + 15m buffer",
    },
    { time: "01:00 PM", status: "break", staff: "All Staff", service: "Lunch Break" },
    {
      time: "02:00 PM",
      status: "booked",
      staff: "Sara Khan",
      customer: "Priya Nair",
      service: "Skin Glow Facial",
      duration: "60m + 15m buffer",
    },
    { time: "03:30 PM", status: "open", staff: "Elena Chen", service: null },
    {
      time: "04:30 PM",
      status: "booked",
      staff: "Alex Rivera",
      customer: "Karthik Iyer",
      service: "Beard Trim & Clean Up",
      duration: "30m + 15m buffer",
    },
    { time: "05:30 PM", status: "open", staff: "Sara Khan", service: null },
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
              Real-time slot engine with automated post-service buffer gaps
            </p>
          </div>

          <div className="flex items-center gap-2 bg-white border border-[#DDDDDD] p-1.5 rounded-full shadow-xs">
            <button className="p-2 hover:bg-[#F7F7F7] rounded-full transition-colors">
              <ChevronLeft className="w-4 h-4 text-[#717171]" />
            </button>
            <span className="text-xs font-bold text-[#222222] px-3">October 2026</span>
            <button className="p-2 hover:bg-[#F7F7F7] rounded-full transition-colors">
              <ChevronRight className="w-4 h-4 text-[#717171]" />
            </button>
          </div>
        </div>

        {/* Day Strip */}
        <div className="bg-white rounded-3xl border border-[#DDDDDD] p-4 flex items-center justify-between gap-2 overflow-x-auto shadow-xs">
          {[
            { day: "Wed", date: 1, active: true },
            { day: "Thu", date: 2, active: false },
            { day: "Fri", date: 3, active: false },
            { day: "Sat", date: 4, active: false },
            { day: "Sun", date: 5, active: false },
            { day: "Mon", date: 6, active: false },
            { day: "Tue", date: 7, active: false },
          ].map((item, idx) => (
            <button
              key={idx}
              onClick={() => setSelectedDay(item.date)}
              className={`flex-1 min-w-[70px] py-3 rounded-2xl flex flex-col items-center gap-1 transition-all ${
                selectedDay === item.date
                  ? "bg-[#222222] text-white shadow-sm"
                  : "hover:bg-[#F7F7F7] text-[#717171]"
              }`}
            >
              <span className="text-[10px] font-extrabold uppercase tracking-wider">{item.day}</span>
              <span className="text-base font-extrabold">{item.date}</span>
            </button>
          ))}
        </div>

        {/* Timeline Slot Stream */}
        <div className="bg-white rounded-3xl border border-[#DDDDDD] p-6 sm:p-8 space-y-4 shadow-xs">
          <div className="flex items-center justify-between border-b border-[#EBEBEB] pb-4">
            <h2 className="text-lg font-bold text-[#222222]">
              Slot Availability Schedule • Oct {selectedDay}, 2026
            </h2>
            <div className="flex items-center gap-3 text-xs">
              <span className="flex items-center gap-1 text-[#717171]">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" /> Booked
              </span>
              <span className="flex items-center gap-1 text-[#717171]">
                <span className="w-2.5 h-2.5 rounded-full bg-slate-300 inline-block" /> Free Slot
              </span>
            </div>
          </div>

          <div className="divide-y divide-[#EBEBEB]">
            {mockSlots.map((slot, i) => (
              <div
                key={i}
                className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-center gap-4">
                  <div className="font-mono text-xs font-extrabold text-[#222222] w-20">
                    {slot.time}
                  </div>

                  <div>
                    {slot.status === "booked" ? (
                      <div>
                        <div className="font-bold text-sm text-[#222222]">{slot.customer}</div>
                        <div className="text-xs text-[#717171]">
                          {slot.service} • Assigned to{" "}
                          <span className="font-semibold text-[#222222]">{slot.staff}</span>
                        </div>
                      </div>
                    ) : slot.status === "break" ? (
                      <div className="text-xs font-semibold text-[#717171] italic">
                        {slot.service}
                      </div>
                    ) : (
                      <div className="text-xs text-slate-500 font-medium">
                        Open for online booking • {slot.staff} available
                      </div>
                    )}
                  </div>
                </div>

                <div>
                  {slot.status === "booked" ? (
                    <span className="text-[10px] font-extrabold px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                      Confirmed • {slot.duration}
                    </span>
                  ) : slot.status === "break" ? (
                    <span className="text-[10px] font-semibold px-3 py-1 rounded-full bg-slate-100 text-slate-600">
                      Interval Break
                    </span>
                  ) : (
                    <span className="text-[10px] font-semibold px-3 py-1 rounded-full bg-slate-50 text-slate-600 border border-slate-200">
                      Available Slot
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
