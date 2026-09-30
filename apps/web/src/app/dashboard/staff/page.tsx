"use client";

import { useState, useEffect } from "react";
import { HostNavbar } from "@/components/host-navbar";
import {
  Plus,
  Users,
  Trash2,
  X,
  AlertCircle,
} from "lucide-react";

interface WorkingHourItem {
  id: string;
  weekday: number; // 0=Sun, 1=Mon, ..., 6=Sat
  startTime: string;
  endTime: string;
}

interface StaffItem {
  id: string;
  name: string;
  isActive: boolean;
  workingHours: WorkingHourItem[];
}

const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

const DEFAULT_STAFF: StaffItem[] = [
  {
    id: "staff-1",
    name: "Alex Rivera",
    isActive: true,
    workingHours: [1, 2, 3, 4, 5, 6].map((w) => ({
      id: `wh-1-${w}`,
      weekday: w,
      startTime: "09:00:00",
      endTime: "18:00:00",
    })),
  },
  {
    id: "staff-2",
    name: "Elena Chen",
    isActive: true,
    workingHours: [1, 2, 3, 4, 5, 6].map((w) => ({
      id: `wh-2-${w}`,
      weekday: w,
      startTime: "10:00:00",
      endTime: "19:00:00",
    })),
  },
  {
    id: "staff-3",
    name: "Sara Khan",
    isActive: true,
    workingHours: [1, 2, 3, 4, 5].map((w) => ({
      id: `wh-3-${w}`,
      weekday: w,
      startTime: "09:00:00",
      endTime: "17:00:00",
    })),
  },
];

export default function StaffPage() {
  const [staffList, setStaffList] = useState<StaffItem[]>(DEFAULT_STAFF);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form state
  const [name, setName] = useState("");

  useEffect(() => {
    fetchStaff();
  }, []);

  async function fetchStaff() {
    try {
      const res = await fetch("/api/vendor/staff");
      const data = await res.json();
      if (data.staff && data.staff.length > 0) {
        setStaffList(data.staff);
      }
    } catch (err) {
      console.error("Failed to load staff", err);
    }
  }

  async function handleCreateStaff(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch("/api/vendor/staff", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to add staff member");
      } else {
        setShowModal(false);
        setName("");
        fetchStaff();
      }
    } catch (err: any) {
      setError(err?.message || "An unexpected error occurred");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDeleteStaff(id: string) {
    if (!confirm("Are you sure you want to remove this staff member?")) return;

    try {
      await fetch(`/api/vendor/staff?id=${id}`, {
        method: "DELETE",
      });
      setStaffList((prev) => prev.filter((s) => s.id !== id));
    } catch (err) {
      console.error("Failed to delete staff member", err);
    }
  }

  return (
    <div className="min-h-screen bg-[#F7F7F7] text-[#222222] font-sans antialiased">
      <HostNavbar />

      <main className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 py-10 space-y-8">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-[#222222] tracking-tight">
              Staff & Working Hours
            </h1>
            <p className="text-xs text-[#717171] mt-1 font-medium">
              Manage your team members and weekly shift schedules
            </p>
          </div>

          <button
            onClick={() => setShowModal(true)}
            className="h-11 px-6 rounded-full bg-[#FF385C] hover:bg-[#E00B41] text-white text-xs font-bold transition-all shadow-md shadow-[#FF385C]/20 cursor-pointer flex items-center gap-2 self-start sm:self-auto"
          >
            <Plus className="w-4 h-4 stroke-[3]" /> Add Staff Member
          </button>
        </div>

        {/* Staff List */}
        {staffList.length === 0 ? (
          <div className="bg-white rounded-3xl border border-[#DDDDDD] p-12 text-center max-w-lg mx-auto space-y-4">
            <div className="w-14 h-14 rounded-full bg-[#F7F7F7] border border-[#EBEBEB] mx-auto flex items-center justify-center text-[#717171]">
              <Users className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-extrabold text-[#222222]">No staff members assigned</h3>
            <p className="text-xs text-[#717171] max-w-xs mx-auto">
              Add your professionals or specialists to configure their weekly shift windows.
            </p>
            <div className="flex items-center justify-center pt-2">
              <button
                onClick={() => setShowModal(true)}
                className="h-10 px-5 rounded-full bg-[#222222] hover:bg-black text-white text-xs font-bold transition-colors cursor-pointer inline-flex items-center gap-2"
              >
                <Plus className="w-3.5 h-3.5" /> Add Staff Member
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {staffList.map((member) => (
              <div
                key={member.id}
                className="bg-white rounded-3xl border border-[#DDDDDD] p-6 sm:p-8 hover:shadow-xs transition-shadow space-y-6"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#EBEBEB] pb-4">
                  <div className="flex items-center gap-4">
                    <div className="h-12 w-12 rounded-full bg-[#222222] text-white flex items-center justify-center font-extrabold text-base">
                      {member.name[0]?.toUpperCase() || "S"}
                    </div>
                    <div>
                      <h3 className="text-lg font-extrabold text-[#222222]">{member.name}</h3>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                          Active Specialist
                        </span>
                        <span className="text-xs text-[#717171]">
                          Protected by Postgres exclusion lock
                        </span>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => handleDeleteStaff(member.id)}
                    className="text-[#717171] hover:text-red-600 p-2 rounded-full hover:bg-red-50 transition-colors self-end sm:self-auto"
                    title="Remove staff member"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                {/* Weekly Shifts Grid */}
                <div>
                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#717171] mb-3">
                    Weekly Working Schedule (Split-Shift Compatible)
                  </h4>
                  <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
                    {[1, 2, 3, 4, 5, 6, 0].map((weekdayNum) => {
                      const dayHours = member.workingHours?.filter(
                        (h) => h.weekday === weekdayNum
                      );
                      const isWorking = dayHours && dayHours.length > 0;

                      return (
                        <div
                          key={weekdayNum}
                          className={`p-3 rounded-2xl border text-center transition-all ${
                            isWorking
                              ? "bg-[#F7F7F7] border-[#DDDDDD]"
                              : "bg-white border-[#EBEBEB] opacity-40"
                          }`}
                        >
                          <div className="text-[11px] font-extrabold text-[#222222]">
                            {WEEKDAYS[weekdayNum].slice(0, 3)}
                          </div>
                          {isWorking ? (
                            <div className="mt-1 space-y-0.5">
                              {dayHours.map((dh) => (
                                <div
                                  key={dh.id}
                                  className="text-[10px] font-mono font-semibold text-emerald-800"
                                >
                                  {dh.startTime.slice(0, 5)} - {dh.endTime.slice(0, 5)}
                                </div>
                              ))}
                            </div>
                          ) : (
                            <div className="text-[10px] text-[#717171] font-medium mt-1">Off</div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Modal for Add Staff */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-[#DDDDDD] w-full max-w-md overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-150">
            <div className="px-6 py-4 border-b border-[#EBEBEB] flex items-center justify-between">
              <h2 className="font-extrabold text-base text-[#222222]">Add Staff Member</h2>
              <button
                onClick={() => setShowModal(false)}
                className="text-[#717171] hover:text-[#222222] p-1.5 rounded-full hover:bg-[#F7F7F7] transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateStaff} className="p-6 space-y-5">
              {error && (
                <div className="p-3 rounded-xl bg-red-50 text-red-700 text-xs border border-red-200 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div className="space-y-1.5">
                <label className="text-xs font-extrabold uppercase tracking-wider text-[#717171] block">
                  Full Name / Specialist
                </label>
                <input
                  type="text"
                  placeholder="e.g. Elena Rostova"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className="w-full h-11 px-4 rounded-xl border border-[#B0B0B0] focus:border-black outline-none text-xs font-semibold text-[#222222]"
                />
              </div>

              <p className="text-[11px] text-[#717171] leading-relaxed">
                By default, Monday–Saturday (09:00 AM - 06:00 PM) working shifts will be assigned to this specialist.
              </p>

              <div className="pt-2 flex items-center justify-end gap-3 border-t border-[#EBEBEB]">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="h-10 px-5 rounded-full border border-[#DDDDDD] hover:bg-[#F7F7F7] text-xs font-bold text-[#222222] transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="h-10 px-6 rounded-full bg-[#FF385C] hover:bg-[#E00B41] text-white text-xs font-bold transition-all shadow-md shadow-[#FF385C]/20 disabled:opacity-50"
                >
                  {submitting ? "Adding..." : "Add Staff"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
