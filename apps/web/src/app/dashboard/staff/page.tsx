"use client";

import { useState, useEffect } from "react";
import { HostNavbar } from "@/components/host-navbar";
import {
  Plus,
  Users,
  Trash2,
  X,
  AlertCircle,
  Calendar,
  Clock,
  Palmtree,
  CheckCircle2,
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

interface BlockoutItem {
  id: string;
  staffId: string | null;
  staffName: string | null;
  startsAt: string;
  endsAt: string;
  reason: string;
}

const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export default function StaffPage() {
  const [staffList, setStaffList] = useState<StaffItem[]>([]);
  const [blockouts, setBlockouts] = useState<BlockoutItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Add Staff Modal
  const [showStaffModal, setShowStaffModal] = useState(false);
  const [newStaffName, setNewStaffName] = useState("");
  const [submittingStaff, setSubmittingStaff] = useState(false);
  const [staffError, setStaffError] = useState<string | null>(null);

  // Vacation / Time Off Modal
  const [showTimeOffModal, setShowTimeOffModal] = useState(false);
  const [selectedStaffId, setSelectedStaffId] = useState<string>("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [reason, setReason] = useState("");
  const [submittingTimeOff, setSubmittingTimeOff] = useState(false);
  const [timeOffError, setTimeOffError] = useState<string | null>(null);

  useEffect(() => {
    fetchStaff();
    fetchBlockouts();
  }, []);

  async function fetchStaff() {
    try {
      const res = await fetch("/api/vendor/staff");
      const data = await res.json();
      if (data.staff) {
        setStaffList(data.staff);
      }
    } catch (err) {
      console.error("Failed to load staff", err);
    } finally {
      setLoading(false);
    }
  }

  async function fetchBlockouts() {
    try {
      const res = await fetch("/api/vendor/time-off");
      const data = await res.json();
      if (data.blockouts) {
        setBlockouts(data.blockouts);
      }
    } catch (err) {
      console.error("Failed to load time-off blockouts", err);
    }
  }

  async function handleCreateStaff(e: React.FormEvent) {
    e.preventDefault();
    setSubmittingStaff(true);
    setStaffError(null);

    try {
      const res = await fetch("/api/vendor/staff", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newStaffName.trim() }),
      });

      const data = await res.json();
      if (!res.ok) {
        setStaffError(data.error || "Failed to add staff member");
      } else {
        setShowStaffModal(false);
        setNewStaffName("");
        fetchStaff();
      }
    } catch (err: any) {
      setStaffError(err?.message || "Failed to create staff");
    } finally {
      setSubmittingStaff(false);
    }
  }

  async function handleToggleActive(id: string, currentActive: boolean) {
    try {
      await fetch("/api/vendor/staff", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, isActive: !currentActive }),
      });
      fetchStaff();
    } catch (err) {
      console.error("Failed to toggle status:", err);
    }
  }

  async function handleDeleteStaff(id: string) {
    if (!confirm("Are you sure you want to remove this staff member? Existing appointments will remain archived.")) {
      return;
    }

    try {
      await fetch(`/api/vendor/staff?id=${id}`, { method: "DELETE" });
      fetchStaff();
    } catch (err) {
      console.error("Failed to delete staff", err);
    }
  }

  async function handleCreateTimeOff(e: React.FormEvent) {
    e.preventDefault();
    setSubmittingTimeOff(true);
    setTimeOffError(null);

    try {
      const res = await fetch("/api/vendor/time-off", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          staffId: selectedStaffId || undefined,
          startsAt: startDate,
          endsAt: endDate,
          reason: reason.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setTimeOffError(data.error || "Failed to schedule time off");
      } else {
        setShowTimeOffModal(false);
        setStartDate("");
        setEndDate("");
        setReason("");
        fetchBlockouts();
      }
    } catch (err: any) {
      setTimeOffError(err?.message || "An unexpected error occurred");
    } finally {
      setSubmittingTimeOff(false);
    }
  }

  async function handleDeleteBlockout(id: string) {
    try {
      await fetch(`/api/vendor/time-off?id=${id}`, { method: "DELETE" });
      fetchBlockouts();
    } catch (err) {
      console.error("Failed to delete blockout:", err);
    }
  }

  return (
    <div className="min-h-screen bg-[#F7F7F7] text-[#222222] font-sans antialiased">
      <HostNavbar />

      <main className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 py-10 space-y-10">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#EBEBEB] pb-6">
          <div>
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#717171] block">
              Workforce Operations
            </span>
            <h1 className="text-3xl font-extrabold text-[#222222] tracking-tight mt-0.5">
              Staff Specialists & Schedules
            </h1>
            <p className="text-xs text-[#717171] mt-1 font-medium">
              Manage specialist shifts, active assignments, and scheduled vacation blockouts
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowTimeOffModal(true)}
              className="h-10 px-4 rounded-full border border-[#DDDDDD] bg-white hover:bg-[#F7F7F7] text-xs font-bold text-[#222222] transition-colors cursor-pointer flex items-center gap-1.5 shadow-xs"
            >
              <Palmtree className="w-3.5 h-3.5 text-amber-600" /> Schedule Time Off
            </button>

            <button
              onClick={() => setShowStaffModal(true)}
              className="h-10 px-5 rounded-full bg-[#222222] hover:bg-black text-white text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5 shadow-xs"
            >
              <Plus className="w-4 h-4" /> Add Specialist
            </button>
          </div>
        </div>

        {/* Scheduled Vacation & Blockouts Section */}
        {blockouts.length > 0 && (
          <div className="bg-white rounded-3xl border border-[#DDDDDD] p-6 sm:p-8 space-y-4 shadow-xs">
            <div className="flex items-center justify-between border-b border-[#EBEBEB] pb-3">
              <div className="flex items-center gap-2.5">
                <Palmtree className="w-5 h-5 text-amber-600" />
                <h3 className="font-extrabold text-base text-[#222222]">Scheduled Time Off & Vacation Leaves</h3>
              </div>
              <span className="text-xs font-bold text-[#717171] bg-[#F7F7F7] px-3 py-1 rounded-full">
                {blockouts.length} active {blockouts.length === 1 ? "blockout" : "blockouts"}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {blockouts.map((b) => (
                <div
                  key={b.id}
                  className="p-4 rounded-2xl bg-[#F7F7F7] border border-[#EBEBEB] flex items-start justify-between gap-3 text-xs"
                >
                  <div className="space-y-1">
                    <span className="font-bold text-[#222222] block">
                      {b.staffName ? b.staffName : "Entire Venue Closed"}
                    </span>
                    <div className="text-[#717171] text-[11px]">
                      {new Date(b.startsAt).toLocaleDateString()} — {new Date(b.endsAt).toLocaleDateString()}
                    </div>
                    <span className="inline-block text-[10px] font-semibold text-amber-800 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200">
                      {b.reason}
                    </span>
                  </div>

                  <button
                    onClick={() => handleDeleteBlockout(b.id)}
                    className="text-[#717171] hover:text-red-600 p-1 rounded-lg"
                    title="Remove leave"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Staff Members List */}
        {loading ? (
          <div className="space-y-4 animate-pulse">
            {[1, 2].map((i) => (
              <div key={i} className="h-44 bg-white rounded-3xl border border-[#DDDDDD]" />
            ))}
          </div>
        ) : staffList.length === 0 ? (
          <div className="bg-white rounded-3xl border border-[#DDDDDD] p-12 text-center max-w-md mx-auto space-y-4 shadow-xs">
            <div className="w-12 h-12 rounded-full bg-[#F7F7F7] border border-[#EBEBEB] mx-auto flex items-center justify-center text-[#717171]">
              <Users className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-extrabold text-[#222222]">No specialists added yet</h3>
            <p className="text-xs text-[#717171]">
              Add your therapists, doctors, or instructors so customers can choose who to book with.
            </p>
            <button
              onClick={() => setShowStaffModal(true)}
              className="h-10 px-5 rounded-full bg-[#222222] text-white text-xs font-bold"
            >
              Add Specialist
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {staffList.map((member) => (
              <div
                key={member.id}
                className="bg-white rounded-3xl border border-[#DDDDDD] p-6 sm:p-8 space-y-6 shadow-xs hover:border-[#717171] transition-colors"
              >
                {/* Staff Top Bar */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#EBEBEB] pb-4">
                  <div className="flex items-center gap-4">
                    <div className="h-12 w-12 rounded-2xl bg-[#222222] text-white flex items-center justify-center font-bold text-base shadow-xs">
                      {member.name[0]}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-extrabold text-lg text-[#222222]">{member.name}</h3>
                        <span
                          className={`text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full ${
                            member.isActive
                              ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                              : "bg-neutral-100 text-neutral-600 border border-neutral-300"
                          }`}
                        >
                          {member.isActive ? "Active" : "On Leave"}
                        </span>
                      </div>
                      <p className="text-xs text-[#717171] mt-0.5">
                        Verified professional specialist • Slot locking enabled
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 self-end sm:self-auto">
                    <button
                      onClick={() => handleToggleActive(member.id, member.isActive)}
                      className={`h-9 px-3.5 rounded-xl border text-xs font-bold transition-colors cursor-pointer ${
                        member.isActive
                          ? "border-[#DDDDDD] hover:bg-[#F7F7F7] text-[#717171]"
                          : "border-emerald-300 bg-emerald-50 text-emerald-800 font-bold"
                      }`}
                    >
                      {member.isActive ? "Mark on Leave" : "Set Active"}
                    </button>

                    <button
                      onClick={() => handleDeleteStaff(member.id)}
                      className="text-[#717171] hover:text-red-600 p-2 rounded-xl hover:bg-red-50 transition-colors"
                      title="Remove specialist"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Weekly Shifts Grid */}
                <div>
                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#717171] mb-3">
                    Weekly Working Schedule (Mon–Sun Shift Pattern)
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

      {/* Modal: Add Staff Member */}
      {showStaffModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-[#DDDDDD] w-full max-w-md overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-150">
            <div className="px-6 py-4 border-b border-[#EBEBEB] flex items-center justify-between">
              <h2 className="font-extrabold text-base text-[#222222]">Add New Specialist</h2>
              <button
                onClick={() => setShowStaffModal(false)}
                className="text-[#717171] hover:text-[#222222] p-1.5 rounded-full hover:bg-[#F7F7F7]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateStaff} className="p-6 space-y-4">
              {staffError && (
                <div className="p-3 rounded-xl bg-red-50 text-red-700 text-xs border border-red-200">
                  {staffError}
                </div>
              )}

              <div className="space-y-1">
                <label className="text-[10px] font-extrabold uppercase tracking-wider text-[#717171] block">
                  Specialist Full Name
                </label>
                <input
                  type="text"
                  placeholder="e.g. Dr. Kavita Sharma"
                  value={newStaffName}
                  onChange={(e) => setNewStaffName(e.target.value)}
                  required
                  className="w-full h-11 px-4 rounded-xl border border-[#B0B0B0] focus:border-black outline-none text-xs font-semibold text-[#222222]"
                />
              </div>

              <p className="text-[11px] text-[#717171]">
                By default, Monday–Saturday (09:00 AM – 06:00 PM) working shifts will be assigned to this specialist.
              </p>

              <div className="pt-2 flex items-center justify-end gap-2 border-t border-[#EBEBEB]">
                <button
                  type="button"
                  onClick={() => setShowStaffModal(false)}
                  className="h-10 px-4 rounded-full border border-[#DDDDDD] text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingStaff}
                  className="h-10 px-6 rounded-full bg-[#222222] hover:bg-black text-white text-xs font-bold disabled:opacity-50"
                >
                  {submittingStaff ? "Adding..." : "Add Specialist"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Schedule Time Off / Vacation */}
      {showTimeOffModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-[#DDDDDD] w-full max-w-md overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-150">
            <div className="px-6 py-4 border-b border-[#EBEBEB] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Palmtree className="w-5 h-5 text-amber-600" />
                <h2 className="font-extrabold text-base text-[#222222]">Schedule Time Off / Vacation</h2>
              </div>
              <button
                onClick={() => setShowTimeOffModal(false)}
                className="text-[#717171] hover:text-[#222222] p-1.5 rounded-full hover:bg-[#F7F7F7]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateTimeOff} className="p-6 space-y-4">
              {timeOffError && (
                <div className="p-3 rounded-xl bg-red-50 text-red-700 text-xs border border-red-200">
                  {timeOffError}
                </div>
              )}

              <div className="space-y-1">
                <label className="text-[10px] font-extrabold uppercase tracking-wider text-[#717171] block">
                  Select Specialist
                </label>
                <select
                  value={selectedStaffId}
                  onChange={(e) => setSelectedStaffId(e.target.value)}
                  className="w-full h-11 px-4 rounded-xl border border-[#B0B0B0] text-xs font-semibold text-[#222222] bg-white cursor-pointer"
                >
                  <option value="">Entire Venue (All Staff)</option>
                  {staffList.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-extrabold uppercase tracking-wider text-[#717171] block">
                    From Date
                  </label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    required
                    className="w-full h-11 px-3 rounded-xl border border-[#B0B0B0] text-xs font-semibold text-[#222222]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-extrabold uppercase tracking-wider text-[#717171] block">
                    To Date
                  </label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    required
                    className="w-full h-11 px-3 rounded-xl border border-[#B0B0B0] text-xs font-semibold text-[#222222]"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-extrabold uppercase tracking-wider text-[#717171] block">
                  Reason for Leave / Closure
                </label>
                <input
                  type="text"
                  placeholder="e.g. Annual Maintenance, Personal Leave, Festival Holiday"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  required
                  className="w-full h-11 px-4 rounded-xl border border-[#B0B0B0] text-xs font-semibold text-[#222222]"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2 border-t border-[#EBEBEB]">
                <button
                  type="button"
                  onClick={() => setShowTimeOffModal(false)}
                  className="h-10 px-4 rounded-full border border-[#DDDDDD] text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingTimeOff}
                  className="h-10 px-6 rounded-full bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold disabled:opacity-50"
                >
                  {submittingTimeOff ? "Scheduling..." : "Schedule Leave"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
