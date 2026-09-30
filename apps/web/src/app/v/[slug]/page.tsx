"use client";

import { useState, use } from "react";
import { useRouter } from "next/navigation";
import { Navbar } from "@/components/navbar";
import {
  Star,
  Share2,
  Heart,
  MapPin,
  Clock,
  ShieldCheck,
  Calendar as CalendarIcon,
  User,
  X,
  CreditCard,
  Building,
} from "lucide-react";

interface ServiceItem {
  id: string;
  name: string;
  description: string;
  durationMinutes: number;
  bufferMinutes: number;
  price: number;
}

const SERVICES: ServiceItem[] = [
  {
    id: "s1",
    name: "Signature Haircut & Blowdry",
    description: "Precision haircut, luxury scalp cleanse, and signature blowdry finish.",
    durationMinutes: 45,
    bufferMinutes: 15,
    price: 499,
  },
  {
    id: "s2",
    name: "Swedish Relaxation Therapy",
    description: "Full body relaxation therapy using aromatic organic herbal oils.",
    durationMinutes: 60,
    bufferMinutes: 15,
    price: 1499,
  },
  {
    id: "s3",
    name: "Beard Sculpting & Hot Towel",
    description: "Custom beard trim with steam hot-towel infusion and organic oil finish.",
    durationMinutes: 30,
    bufferMinutes: 10,
    price: 350,
  },
  {
    id: "s4",
    name: "Hydra Glow Express Facial",
    description: "Deep pore ultrasonic extraction, hyaluronic acid hydration, and cooling sheet mask.",
    durationMinutes: 45,
    bufferMinutes: 15,
    price: 899,
  },
];

const STAFF_MEMBERS = [
  { id: "st1", name: "Alex Rivera", role: "Master Stylist", rating: "4.98" },
  { id: "st2", name: "Elena Chen", role: "Lead Wellness Therapist", rating: "4.96" },
  { id: "st3", name: "Sara Khan", role: "Senior Colorist", rating: "4.95" },
];

const AVAILABLE_SLOTS = [
  "10:00 AM",
  "11:30 AM",
  "02:00 PM",
  "03:30 PM",
  "04:30 PM",
  "06:00 PM",
];

export default function VendorStorefrontPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const router = useRouter();
  const resolvedParams = use(params);
  const slug = resolvedParams.slug;

  const [selectedService, setSelectedService] = useState<ServiceItem>(SERVICES[0]);
  const [selectedStaff, setSelectedStaff] = useState<string>("Alex Rivera");
  const [selectedSlot, setSelectedSlot] = useState<string>("10:00 AM");
  const [selectedDate, setSelectedDate] = useState<string>("Today, Oct 1");
  const [showCheckout, setShowCheckout] = useState(false);

  // Checkout form
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [paymentMode, setPaymentMode] = useState<"online" | "at_venue">("at_venue");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleConfirmBooking(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/bookings/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          vendorSlug: slug,
          serviceName: selectedService.name,
          staffName: selectedStaff,
          date: "2026-10-01",
          timeSlot: selectedSlot,
          priceRupees: selectedService.price,
          paymentMode,
          customerName,
          customerEmail,
          customerPhone,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to confirm reservation");
      } else {
        router.push(`/booking/${data.bookingCode || "SLOT-98421"}`);
      }
    } catch (err: any) {
      setError(err?.message || "An unexpected error occurred");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-white text-[#222222] font-sans antialiased">
      <Navbar />

      <main className="max-w-[1280px] mx-auto px-4 sm:px-8 py-8 space-y-8">
        {/* Title Header */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#222222]">
              Aura Luxury Hair Lounge & Spa
            </h1>
            <div className="flex items-center gap-3 text-xs font-semibold text-[#222222]">
              <button className="flex items-center gap-1.5 hover:bg-[#F7F7F7] px-3 py-2 rounded-lg transition-colors cursor-pointer underline">
                <Share2 className="w-3.5 h-3.5" /> Share
              </button>
              <button className="flex items-center gap-1.5 hover:bg-[#F7F7F7] px-3 py-2 rounded-lg transition-colors cursor-pointer underline">
                <Heart className="w-3.5 h-3.5" /> Save
              </button>
            </div>
          </div>

          <div className="flex items-center gap-3 text-xs text-[#717171] flex-wrap">
            <span className="font-extrabold text-[#222222] flex items-center gap-1">
              <Star className="w-3.5 h-3.5 fill-[#222222] text-[#222222]" /> 4.98
            </span>
            <span>•</span>
            <span className="underline font-semibold text-[#222222]">142 reviews</span>
            <span>•</span>
            <span className="bg-[#F7F7F7] text-[#222222] font-bold px-2 py-0.5 rounded-md">
              Guest favorite
            </span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5" /> Indiranagar 100ft Road, Bangalore
            </span>
          </div>
        </div>

        {/* Airbnb 5-Photo Gallery Collage */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-2 rounded-3xl overflow-hidden h-[340px] sm:h-[420px]">
          <div className="md:col-span-2 relative bg-gradient-to-tr from-amber-200 via-rose-200 to-pink-300 flex items-end p-6">
            <span className="bg-white/90 backdrop-blur-xs text-[#222222] text-xs font-bold px-3 py-1.5 rounded-full shadow-xs">
              Primary Salon Studio
            </span>
          </div>

          <div className="hidden md:grid grid-rows-2 gap-2">
            <div className="bg-gradient-to-tr from-rose-100 to-amber-100 rounded-lg flex items-end p-4">
              <span className="text-[11px] font-semibold text-[#222222] bg-white/80 px-2 py-0.5 rounded-md">
                Styling Stations
              </span>
            </div>
            <div className="bg-gradient-to-tr from-cyan-100 to-blue-200 rounded-lg flex items-end p-4">
              <span className="text-[11px] font-semibold text-[#222222] bg-white/80 px-2 py-0.5 rounded-md">
                Spa Suite
              </span>
            </div>
          </div>

          <div className="hidden md:grid grid-rows-2 gap-2">
            <div className="bg-gradient-to-tr from-purple-100 to-pink-200 rounded-lg flex items-end p-4">
              <span className="text-[11px] font-semibold text-[#222222] bg-white/80 px-2 py-0.5 rounded-md">
                Private Lounge
              </span>
            </div>
            <div className="bg-gradient-to-tr from-emerald-100 to-teal-200 rounded-lg flex items-end p-4">
              <span className="text-[11px] font-semibold text-[#222222] bg-white/80 px-2 py-0.5 rounded-md">
                Aromatherapy Bar
              </span>
            </div>
          </div>
        </div>

        {/* Content & Booking Split Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 pt-6">
          {/* Left Column: Details & Services */}
          <div className="lg:col-span-2 space-y-8">
            {/* Host Details */}
            <div className="flex items-center justify-between border-b border-[#EBEBEB] pb-6">
              <div>
                <h2 className="text-xl font-bold text-[#222222]">
                  Salon Experience hosted by Aura Wellness
                </h2>
                <p className="text-xs text-[#717171] mt-0.5">
                  3 verified specialists • 45m average appointment • Instant confirmation
                </p>
              </div>
              <div className="h-14 w-14 rounded-full bg-[#FF385C] text-white flex items-center justify-center font-extrabold text-xl shadow-xs">
                A
              </div>
            </div>

            {/* Highlights */}
            <div className="space-y-4 border-b border-[#EBEBEB] pb-6">
              <div className="flex items-start gap-4">
                <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-sm text-[#222222]">Zero Concurrency Conflict</h4>
                  <p className="text-xs text-[#717171]">
                    Every slot is locked via PostgreSQL btree_gist exclusion constraints to guarantee no double-bookings.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <Clock className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-sm text-[#222222]">Dedicated Turnaround Buffers</h4>
                  <p className="text-xs text-[#717171]">
                    15-minute hygiene buffer is automatically appended after each booking for disinfection.
                  </p>
                </div>
              </div>
            </div>

            {/* Services Menu Picker */}
            <div className="space-y-4 border-b border-[#EBEBEB] pb-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-extrabold text-[#222222]">Select a Treatment</h3>
                <span className="text-xs text-[#717171]">Step 1 of 2</span>
              </div>

              <div className="space-y-3">
                {SERVICES.map((svc) => {
                  const isSelected = selectedService.id === svc.id;
                  return (
                    <div
                      key={svc.id}
                      onClick={() => setSelectedService(svc)}
                      className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-4 ${
                        isSelected
                          ? "border-[#222222] bg-[#F7F7F7] shadow-xs"
                          : "border-[#DDDDDD] hover:border-[#717171]"
                      }`}
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-sm text-[#222222]">{svc.name}</span>
                          {isSelected && (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#222222] text-white">
                              Selected
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-[#717171]">{svc.description}</p>
                        <div className="text-[11px] text-[#717171] font-medium flex items-center gap-2 pt-0.5">
                          <span>{svc.durationMinutes} mins</span>
                          <span>•</span>
                          <span>+{svc.bufferMinutes}m buffer</span>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <div className="text-base font-extrabold text-[#222222]">
                          ₹{svc.price}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Staff Specialists */}
            <div className="space-y-4 border-b border-[#EBEBEB] pb-6">
              <h3 className="text-lg font-extrabold text-[#222222]">Meet Your Specialists</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {STAFF_MEMBERS.map((st) => {
                  const isChosen = selectedStaff === st.name;
                  return (
                    <button
                      key={st.id}
                      onClick={() => setSelectedStaff(st.name)}
                      className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                        isChosen
                          ? "border-[#222222] bg-[#F7F7F7] shadow-xs"
                          : "border-[#DDDDDD] hover:border-[#717171]"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-full bg-[#222222] text-white flex items-center justify-center font-bold text-xs">
                          {st.name[0]}
                        </div>
                        <div>
                          <div className="font-bold text-xs text-[#222222]">{st.name}</div>
                          <div className="text-[10px] text-[#717171]">{st.role}</div>
                        </div>
                      </div>
                      <div className="mt-3 flex items-center justify-between text-[11px]">
                        <span className="text-emerald-700 font-bold flex items-center gap-1">
                          <Star className="w-3 h-3 fill-emerald-700" /> {st.rating}
                        </span>
                        {isChosen ? (
                          <span className="text-xs font-bold text-[#222222]">Selected</span>
                        ) : (
                          <span className="text-[10px] text-[#717171]">Select</span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Column: Airbnb Floating Sticky Booking Capsule */}
          <div>
            <div className="sticky top-28 bg-white border border-[#DDDDDD] rounded-3xl p-6 shadow-[0_6px_20px_rgba(0,0,0,0.08)] space-y-6">
              {/* Header Price */}
              <div className="flex items-baseline justify-between border-b border-[#EBEBEB] pb-4">
                <div>
                  <span className="text-2xl font-extrabold text-[#222222]">
                    ₹{selectedService.price}
                  </span>
                  <span className="text-xs text-[#717171]"> / appointment</span>
                </div>
                <div className="flex items-center gap-1 text-xs font-semibold text-[#222222]">
                  <Star className="w-3.5 h-3.5 fill-[#222222]" /> 4.98 • 142 reviews
                </div>
              </div>

              {/* Booking Controls Capsule */}
              <div className="rounded-2xl border border-[#B0B0B0] overflow-hidden text-xs">
                {/* Date Row */}
                <div className="p-3 border-b border-[#B0B0B0] flex items-center justify-between">
                  <div>
                    <label className="text-[9px] font-extrabold uppercase tracking-wider text-[#717171] block">
                      Date
                    </label>
                    <select
                      value={selectedDate}
                      onChange={(e) => setSelectedDate(e.target.value)}
                      className="font-bold text-[#222222] bg-transparent outline-none cursor-pointer mt-0.5"
                    >
                      <option>Today, Oct 1</option>
                      <option>Tomorrow, Oct 2</option>
                      <option>Friday, Oct 3</option>
                      <option>Saturday, Oct 4</option>
                    </select>
                  </div>
                  <CalendarIcon className="w-4 h-4 text-[#717171]" />
                </div>

                {/* Specialist Row */}
                <div className="p-3 border-b border-[#B0B0B0] flex items-center justify-between">
                  <div>
                    <label className="text-[9px] font-extrabold uppercase tracking-wider text-[#717171] block">
                      Specialist
                    </label>
                    <span className="font-bold text-[#222222] block mt-0.5">
                      {selectedStaff}
                    </span>
                  </div>
                  <User className="w-4 h-4 text-[#717171]" />
                </div>

                {/* Time Slot Picker */}
                <div className="p-3 bg-[#F7F7F7]">
                  <label className="text-[9px] font-extrabold uppercase tracking-wider text-[#717171] block mb-2">
                    Available Time Slots
                  </label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {AVAILABLE_SLOTS.map((slot) => {
                      const isSlotChosen = selectedSlot === slot;
                      return (
                        <button
                          key={slot}
                          type="button"
                          onClick={() => setSelectedSlot(slot)}
                          className={`py-1.5 rounded-lg text-center font-mono text-[11px] font-bold transition-all cursor-pointer ${
                            isSlotChosen
                              ? "bg-[#222222] text-white"
                              : "bg-white border border-[#DDDDDD] text-[#222222] hover:border-black"
                          }`}
                        >
                          {slot}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Action Button */}
              <button
                type="button"
                onClick={() => setShowCheckout(true)}
                className="w-full h-12 rounded-xl bg-gradient-to-r from-[#E61E4D] via-[#E31C5F] to-[#D70466] hover:opacity-95 text-white font-extrabold text-sm shadow-md transition-all cursor-pointer"
              >
                Reserve Slot
              </button>

              <p className="text-center text-[11px] text-[#717171]">
                You won&apos;t be charged yet
              </p>

              {/* Price Calculation breakdown */}
              <div className="space-y-2 text-xs text-[#717171] pt-2 border-t border-[#EBEBEB]">
                <div className="flex justify-between">
                  <span className="underline">{selectedService.name}</span>
                  <span className="text-[#222222] font-semibold">₹{selectedService.price}</span>
                </div>
                <div className="flex justify-between">
                  <span className="underline">Slotly Booking Protection</span>
                  <span className="text-emerald-700 font-bold">FREE</span>
                </div>
                <div className="flex justify-between font-extrabold text-sm text-[#222222] pt-2 border-t border-[#EBEBEB]">
                  <span>Total (INR)</span>
                  <span>₹{selectedService.price}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Checkout Modal / Reservation Drawer */}
      {showCheckout && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-[#DDDDDD] w-full max-w-lg overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-150">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-[#EBEBEB] flex items-center justify-between">
              <div>
                <h2 className="font-extrabold text-base text-[#222222]">Confirm your booking</h2>
                <p className="text-[11px] text-[#717171]">
                  {selectedDate} at {selectedSlot} • {selectedStaff}
                </p>
              </div>
              <button
                onClick={() => setShowCheckout(false)}
                className="text-[#717171] hover:text-[#222222] p-1.5 rounded-full hover:bg-[#F7F7F7] transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleConfirmBooking} className="p-6 space-y-4">
              {error && (
                <div className="p-3 rounded-xl bg-red-50 text-red-700 text-xs border border-red-200">
                  {error}
                </div>
              )}

              <div className="space-y-1">
                <label className="text-[10px] font-extrabold uppercase tracking-wider text-[#717171] block">
                  Your Full Name
                </label>
                <input
                  type="text"
                  placeholder="e.g. Ananya Sharma"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  required
                  className="w-full h-11 px-4 rounded-xl border border-[#B0B0B0] focus:border-black outline-none text-xs font-semibold text-[#222222]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-extrabold uppercase tracking-wider text-[#717171] block">
                    Email Address
                  </label>
                  <input
                    type="email"
                    placeholder="you@domain.com"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    required
                    className="w-full h-11 px-4 rounded-xl border border-[#B0B0B0] focus:border-black outline-none text-xs font-semibold text-[#222222]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-extrabold uppercase tracking-wider text-[#717171] block">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    placeholder="9876543210"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    required
                    className="w-full h-11 px-4 rounded-xl border border-[#B0B0B0] focus:border-black outline-none text-xs font-semibold text-[#222222]"
                  />
                </div>
              </div>

              {/* Payment Mode Selector */}
              <div className="space-y-2 pt-2">
                <label className="text-[10px] font-extrabold uppercase tracking-wider text-[#717171] block">
                  Payment Mode
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setPaymentMode("at_venue")}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex items-center gap-2.5 ${
                      paymentMode === "at_venue"
                        ? "border-[#222222] bg-[#F7F7F7] font-bold text-[#222222]"
                        : "border-[#DDDDDD] text-[#717171]"
                    }`}
                  >
                    <Building className="w-4 h-4 shrink-0 text-[#222222]" />
                    <div>
                      <div className="text-xs">Pay at Venue</div>
                      <div className="text-[10px] font-normal text-[#717171]">Cash / UPI in store</div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMode("online")}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex items-center gap-2.5 ${
                      paymentMode === "online"
                        ? "border-[#222222] bg-[#F7F7F7] font-bold text-[#222222]"
                        : "border-[#DDDDDD] text-[#717171]"
                    }`}
                  >
                    <CreditCard className="w-4 h-4 shrink-0 text-[#FF385C]" />
                    <div>
                      <div className="text-xs">Pay Online</div>
                      <div className="text-[10px] font-normal text-[#717171]">Instant Razorpay</div>
                    </div>
                  </button>
                </div>
              </div>

              {/* Total & Submit */}
              <div className="pt-4 border-t border-[#EBEBEB] flex items-center justify-between">
                <div>
                  <span className="text-[10px] uppercase font-bold text-[#717171] block">
                    Amount Payable
                  </span>
                  <span className="text-xl font-extrabold text-[#222222]">
                    ₹{selectedService.price}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowCheckout(false)}
                    className="h-10 px-4 rounded-full border border-[#DDDDDD] hover:bg-[#F7F7F7] text-xs font-bold text-[#222222]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="h-11 px-6 rounded-full bg-gradient-to-r from-[#E61E4D] via-[#E31C5F] to-[#D70466] hover:opacity-95 text-white font-extrabold text-xs shadow-md disabled:opacity-50"
                  >
                    {loading ? "Confirming..." : "Confirm Reservation"}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
