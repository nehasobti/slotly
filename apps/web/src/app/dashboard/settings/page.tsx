"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { HostNavbar } from "@/components/host-navbar";
import {
  Save,
  Building,
  Clock,
  ShieldCheck,
  CreditCard,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

export default function VendorSettingsPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const [slug, setSlug] = useState("");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");

  // Booking rules
  const [bookingWindowDays, setBookingWindowDays] = useState(30);
  const [minNoticeMinutes, setMinNoticeMinutes] = useState(60);
  const [slotIntervalMinutes, setSlotIntervalMinutes] = useState(30);
  const [cancellationHours, setCancellationHours] = useState(24);
  const [allowPayAtVenue, setAllowPayAtVenue] = useState(true);

  useEffect(() => {
    async function loadSettings() {
      try {
        const res = await fetch("/api/vendor/settings");
        if (res.ok) {
          const data = await res.json();
          const v = data.vendor;
          setSlug(v.slug);
          setName(v.name);
          setDescription(v.description || "");
          setPhone(v.phone);
          setAddress(v.address);
          setCity(v.city);

          if (v.settings) {
            setBookingWindowDays(v.settings.bookingWindowDays || 30);
            setMinNoticeMinutes(v.settings.minNoticeMinutes || 60);
            setSlotIntervalMinutes(v.settings.slotIntervalMinutes || 30);
            setCancellationHours(v.settings.cancellationHours || 24);
            setAllowPayAtVenue(v.settings.allowPayAtVenue !== false);
          }
        }
      } catch (err) {
        console.error("Failed to load settings:", err);
      } finally {
        setLoading(false);
      }
    }

    loadSettings();
  }, []);

  async function handleSaveSettings(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSuccessMsg("");
    setErrorMsg("");

    try {
      const res = await fetch("/api/vendor/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          description: description.trim(),
          phone: phone.trim(),
          address: address.trim(),
          city: city.trim(),
          bookingWindowDays: Number(bookingWindowDays),
          minNoticeMinutes: Number(minNoticeMinutes),
          slotIntervalMinutes: Number(slotIntervalMinutes),
          cancellationHours: Number(cancellationHours),
          allowPayAtVenue: Boolean(allowPayAtVenue),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Failed to save settings");
      } else {
        setSuccessMsg("Business settings and booking rules updated successfully!");
        setTimeout(() => setSuccessMsg(""), 4000);
      }
    } catch (err: any) {
      setErrorMsg(err?.message || "An unexpected error occurred");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#F7F7F7] text-[#222222] font-sans antialiased">
      <HostNavbar />

      <main className="max-w-[1080px] mx-auto px-4 sm:px-8 py-10 space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#EBEBEB] pb-6">
          <div>
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#717171] block">
              Host Management
            </span>
            <h1 className="text-3xl font-extrabold text-[#222222] tracking-tight mt-0.5">
              Business Profile & Policies
            </h1>
            <p className="text-xs text-[#717171] mt-1 font-medium">
              Configure your venue details, booking lead times, cancellation window, and payment preferences
            </p>
          </div>

          {slug && (
            <Link
              href={`/v/${slug}`}
              target="_blank"
              className="h-10 px-4 rounded-full border border-[#DDDDDD] bg-white hover:bg-[#F7F7F7] text-xs font-bold text-[#222222] transition-colors inline-flex items-center gap-1.5 self-start sm:self-auto shadow-xs"
            >
              <span>View Live Storefront</span>
              <ExternalLink className="w-3.5 h-3.5 text-[#717171]" />
            </Link>
          )}
        </div>

        {/* Feedback Messages */}
        {successMsg && (
          <div className="p-4 rounded-2xl bg-emerald-50 text-emerald-800 text-xs font-semibold border border-emerald-200 flex items-center gap-2 animate-in fade-in">
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
            <span>{successMsg}</span>
          </div>
        )}

        {errorMsg && (
          <div className="p-4 rounded-2xl bg-red-50 text-red-700 text-xs font-semibold border border-red-200 flex items-center gap-2 animate-in fade-in">
            <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
            <span>{errorMsg}</span>
          </div>
        )}

        {loading ? (
          <div className="space-y-6 animate-pulse">
            <div className="h-64 bg-white rounded-3xl border border-[#DDDDDD]" />
            <div className="h-64 bg-white rounded-3xl border border-[#DDDDDD]" />
          </div>
        ) : (
          <form onSubmit={handleSaveSettings} className="space-y-8">
            {/* Card 1: Business Profile */}
            <div className="bg-white rounded-3xl border border-[#DDDDDD] p-6 sm:p-8 space-y-6 shadow-xs">
              <div className="flex items-center gap-3 border-b border-[#EBEBEB] pb-4">
                <div className="h-10 w-10 rounded-2xl bg-[#F7F7F7] border border-[#DDDDDD] flex items-center justify-center text-[#222222]">
                  <Building className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-extrabold text-[#222222]">Venue & Contact Information</h2>
                  <p className="text-xs text-[#717171]">Details presented to clients on your public booking page</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1 sm:col-span-2">
                  <label className="text-[10px] font-extrabold uppercase tracking-wider text-[#717171] block">
                    Business Name
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    className="w-full h-11 px-4 rounded-xl border border-[#B0B0B0] focus:border-black outline-none text-xs font-semibold text-[#222222]"
                  />
                </div>

                <div className="space-y-1 sm:col-span-2">
                  <label className="text-[10px] font-extrabold uppercase tracking-wider text-[#717171] block">
                    About / Description
                  </label>
                  <textarea
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Describe your atmosphere, hygiene protocols, and specialties..."
                    className="w-full p-3.5 rounded-2xl border border-[#B0B0B0] focus:border-black outline-none text-xs font-medium text-[#222222] resize-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-extrabold uppercase tracking-wider text-[#717171] block">
                    Contact Phone
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    required
                    className="w-full h-11 px-4 rounded-xl border border-[#B0B0B0] focus:border-black outline-none text-xs font-semibold text-[#222222]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-extrabold uppercase tracking-wider text-[#717171] block">
                    City
                  </label>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    required
                    className="w-full h-11 px-4 rounded-xl border border-[#B0B0B0] focus:border-black outline-none text-xs font-semibold text-[#222222]"
                  />
                </div>

                <div className="space-y-1 sm:col-span-2">
                  <label className="text-[10px] font-extrabold uppercase tracking-wider text-[#717171] block">
                    Full Venue Address
                  </label>
                  <input
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    required
                    placeholder="Street, Landmark, Neighborhood"
                    className="w-full h-11 px-4 rounded-xl border border-[#B0B0B0] focus:border-black outline-none text-xs font-semibold text-[#222222]"
                  />
                </div>
              </div>
            </div>

            {/* Card 2: Slot & Policy Rules */}
            <div className="bg-white rounded-3xl border border-[#DDDDDD] p-6 sm:p-8 space-y-6 shadow-xs">
              <div className="flex items-center gap-3 border-b border-[#EBEBEB] pb-4">
                <div className="h-10 w-10 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
                  <Clock className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-extrabold text-[#222222]">Scheduling & Concurrency Rules</h2>
                  <p className="text-xs text-[#717171]">Fine-tune booking lead times and turnaround intervals</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {/* Booking Window */}
                <div className="p-4 rounded-2xl bg-[#F7F7F7] border border-[#EBEBEB] space-y-2">
                  <label className="text-[10px] font-extrabold uppercase tracking-wider text-[#717171] block">
                    Advance Booking Window
                  </label>
                  <select
                    value={bookingWindowDays}
                    onChange={(e) => setBookingWindowDays(Number(e.target.value))}
                    className="w-full h-10 px-3 rounded-xl border border-[#DDDDDD] bg-white font-bold text-xs text-[#222222] cursor-pointer"
                  >
                    <option value={7}>Up to 7 days in advance</option>
                    <option value={14}>Up to 14 days in advance</option>
                    <option value={30}>Up to 30 days in advance (Recommended)</option>
                    <option value={60}>Up to 60 days in advance</option>
                    <option value={90}>Up to 90 days in advance</option>
                  </select>
                  <p className="text-[11px] text-[#717171]">
                    Prevents clients from booking dates beyond your operational horizon.
                  </p>
                </div>

                {/* Minimum Notice */}
                <div className="p-4 rounded-2xl bg-[#F7F7F7] border border-[#EBEBEB] space-y-2">
                  <label className="text-[10px] font-extrabold uppercase tracking-wider text-[#717171] block">
                    Minimum Advance Notice
                  </label>
                  <select
                    value={minNoticeMinutes}
                    onChange={(e) => setMinNoticeMinutes(Number(e.target.value))}
                    className="w-full h-10 px-3 rounded-xl border border-[#DDDDDD] bg-white font-bold text-xs text-[#222222] cursor-pointer"
                  >
                    <option value={15}>15 minutes before slot</option>
                    <option value={30}>30 minutes before slot</option>
                    <option value={60}>1 hour before slot</option>
                    <option value={120}>2 hours before slot (Recommended)</option>
                    <option value={240}>4 hours before slot</option>
                  </select>
                  <p className="text-[11px] text-[#717171]">
                    Gives staff sufficient preparation time before an appointment begins.
                  </p>
                </div>

                {/* Slot Interval */}
                <div className="p-4 rounded-2xl bg-[#F7F7F7] border border-[#EBEBEB] space-y-2">
                  <label className="text-[10px] font-extrabold uppercase tracking-wider text-[#717171] block">
                    Calendar Slot Grid Cadence
                  </label>
                  <select
                    value={slotIntervalMinutes}
                    onChange={(e) => setSlotIntervalMinutes(Number(e.target.value))}
                    className="w-full h-10 px-3 rounded-xl border border-[#DDDDDD] bg-white font-bold text-xs text-[#222222] cursor-pointer"
                  >
                    <option value={15}>15-minute intervals</option>
                    <option value={30}>30-minute intervals (Standard)</option>
                    <option value={45}>45-minute intervals</option>
                    <option value={60}>60-minute intervals</option>
                  </select>
                  <p className="text-[11px] text-[#717171]">
                    Determines step intervals when generating available slot buttons.
                  </p>
                </div>

                {/* Cancellation Policy Window */}
                <div className="p-4 rounded-2xl bg-[#F7F7F7] border border-[#EBEBEB] space-y-2">
                  <label className="text-[10px] font-extrabold uppercase tracking-wider text-[#717171] block">
                    Free Cancellation Cutoff
                  </label>
                  <select
                    value={cancellationHours}
                    onChange={(e) => setCancellationHours(Number(e.target.value))}
                    className="w-full h-10 px-3 rounded-xl border border-[#DDDDDD] bg-white font-bold text-xs text-[#222222] cursor-pointer"
                  >
                    <option value={6}>Up to 6 hours before start</option>
                    <option value={12}>Up to 12 hours before start</option>
                    <option value={24}>Up to 24 hours before start (Standard)</option>
                    <option value={48}>Up to 48 hours before start</option>
                  </select>
                  <p className="text-[11px] text-[#717171]">
                    Cancellations within this period qualify for instant full refund.
                  </p>
                </div>
              </div>

              {/* Payment Mode Preference Toggle */}
              <div className="pt-4 border-t border-[#EBEBEB]">
                <div className="flex items-center justify-between p-4 rounded-2xl bg-[#F7F7F7] border border-[#EBEBEB]">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                      <CreditCard className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="font-extrabold text-sm text-[#222222]">
                        Allow Pay at Venue (In-store Cash / UPI)
                      </div>
                      <div className="text-[11px] text-[#717171]">
                        When enabled, clients can reserve slots without immediate online card payment.
                      </div>
                    </div>
                  </div>

                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={allowPayAtVenue}
                      onChange={(e) => setAllowPayAtVenue(e.target.checked)}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-neutral-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-neutral-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#222222]"></div>
                  </label>
                </div>
              </div>
            </div>

            {/* Sticky Save Bar */}
            <div className="flex items-center justify-between pt-2">
              <div className="text-xs text-[#717171] flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>All changes persist directly to PostgreSQL</span>
              </div>

              <button
                type="submit"
                disabled={saving}
                className="h-12 px-8 rounded-full bg-[#222222] hover:bg-black text-white text-xs font-extrabold shadow-md transition-all cursor-pointer flex items-center gap-2 disabled:opacity-50"
              >
                <Save className="w-4 h-4" />
                {saving ? "Saving Changes..." : "Save Settings"}
              </button>
            </div>
          </form>
        )}
      </main>
    </div>
  );
}
