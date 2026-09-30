"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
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
  Award,
  Sparkles,
  CheckCircle2,
  Smartphone,
  QrCode,
  Lock,
} from "lucide-react";
import { VENDOR_CATALOG, VendorDetail, ServiceItem, ReviewItem } from "@/lib/catalog";

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof window === "undefined") return resolve(false);
    if ((window as any).Razorpay) return resolve(true);
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export default function VendorStorefrontPage() {
  const router = useRouter();
  const params = useParams();
  const slug = (params?.slug as string) || "aura-luxury-spa";

  const vendor: VendorDetail = VENDOR_CATALOG[slug] || VENDOR_CATALOG["aura-luxury-spa"];

  const [selectedService, setSelectedService] = useState<ServiceItem>(vendor.services[0]);
  const [selectedStaff, setSelectedStaff] = useState<string>(vendor.staff[0].name);
  const [selectedDate, setSelectedDate] = useState<string>("Today, Oct 1");
  const [selectedSlot, setSelectedSlot] = useState<string>(vendor.slots[0]);

  // Reviews state (combines catalog reviews + live DB reviews)
  const [reviewsList, setReviewsList] = useState<ReviewItem[]>(vendor.customerReviews || []);

  // Checkout Modal State
  const [showCheckout, setShowCheckout] = useState(false);
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [paymentMode, setPaymentMode] = useState<"online" | "at_venue">("at_venue");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Coupons & Promo Codes (Section 5.2 Phase 2)
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<{
    code: string;
    discount: number;
    label: string;
  } | null>(null);
  const [couponError, setCouponError] = useState("");

  // Razorpay Simulator Modal State (fallback for testing without live popup)
  const [showRazorpaySim, setShowRazorpaySim] = useState(false);
  const [simPaymentMethod, setSimPaymentMethod] = useState<"upi" | "card" | "netbanking">("upi");
  const [simulatingPayment, setSimulatingPayment] = useState(false);
  const [razorpayOrder, setRazorpayOrder] = useState<{
    orderId: string;
    bookingCode: string;
    amountPaise: number;
  } | null>(null);

  // Fetch live reviews on mount
  useEffect(() => {
    async function loadReviews() {
      try {
        const res = await fetch(`/api/vendor/reviews?slug=${slug}`);
        if (res.ok) {
          const data = await res.json();
          if (data.reviews && data.reviews.length > 0) {
            setReviewsList(data.reviews);
          }
        }
      } catch (err) {
        console.error("Could not fetch reviews:", err);
      }
    }
    loadReviews();
  }, [slug]);

  function handleApplyCoupon(e: React.FormEvent) {
    e.preventDefault();
    setCouponError("");
    const clean = couponInput.trim().toUpperCase();
    if (!clean) return;

    if (clean === "WELCOME20") {
      const discount = Math.round(selectedService.price * 0.2);
      setAppliedCoupon({
        code: "WELCOME20",
        discount,
        label: "20% Welcome Offer Applied",
      });
    } else if (clean === "SLOTLY50") {
      const discount = Math.min(selectedService.price, 50);
      setAppliedCoupon({
        code: "SLOTLY50",
        discount,
        label: "₹50 Promo Voucher Applied",
      });
    } else if (clean === "FREESPA") {
      setAppliedCoupon({
        code: "FREESPA",
        discount: selectedService.price,
        label: "100% Free Trial Appointment",
      });
    } else {
      setCouponError("Invalid coupon code. Try WELCOME20 or SLOTLY50.");
    }
  }

  async function handleConfirmBooking(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const finalPrice = appliedCoupon
      ? Math.max(0, selectedService.price - appliedCoupon.discount)
      : selectedService.price;

    try {
      // 1. Create booking reservation in database
      const res = await fetch("/api/bookings/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          vendorSlug: slug,
          serviceName: selectedService.name,
          staffName: selectedStaff,
          date: "2026-10-01",
          timeSlot: selectedSlot,
          priceRupees: finalPrice,
          paymentMode,
          customerName,
          customerEmail,
          customerPhone,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to confirm reservation");
      }

      const bookingCode = data.bookingCode || "SLOT-98421";

      // 2. If Pay at Venue, immediately route to pass
      if (paymentMode === "at_venue") {
        router.push(`/booking/${bookingCode}`);
        return;
      }

      // 3. If Pay Online, create Razorpay Order
      const orderRes = await fetch("/api/payments/razorpay/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bookingCode }),
      });

      const orderData = await orderRes.json();
      if (!orderRes.ok) {
        throw new Error(orderData.error || "Failed to initialize Razorpay payment");
      }

      // If simulated fallback
      if (orderData.isSimulated) {
        setRazorpayOrder({
          orderId: orderData.orderId,
          bookingCode,
          amountPaise: orderData.amountPaise,
        });
        setShowCheckout(false);
        setShowRazorpaySim(true);
        return;
      }

      // Real Razorpay popup
      const scriptReady = await loadRazorpayScript();
      if (!scriptReady) {
        // Fallback to test drawer if script fails to load
        setRazorpayOrder({
          orderId: orderData.orderId,
          bookingCode,
          amountPaise: orderData.amountPaise,
        });
        setShowCheckout(false);
        setShowRazorpaySim(true);
        return;
      }

      const options = {
        key: orderData.keyId,
        amount: orderData.amountPaise,
        currency: "INR",
        name: "Slotly Marketplace",
        description: `${selectedService.name} at ${vendor.name}`,
        order_id: orderData.orderId,
        prefill: {
          name: customerName,
          email: customerEmail,
          contact: customerPhone,
        },
        theme: { color: "#FF385C" },
        handler: async function (response: any) {
          try {
            await fetch("/api/payments/razorpay/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                bookingCode,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              }),
            });
            router.push(`/booking/${bookingCode}`);
          } catch (vErr) {
            console.error("Verification error:", vErr);
            router.push(`/booking/${bookingCode}`);
          }
        },
        modal: {
          ondismiss: function () {
            setLoading(false);
          },
        },
      };

      const rzp = new (window as any).Razorpay(options);
      rzp.open();
    } catch (err: any) {
      setError(err?.message || "An unexpected error occurred");
    } finally {
      setLoading(false);
    }
  }

  async function handleCompleteSimulatedPayment() {
    if (!razorpayOrder) return;
    setSimulatingPayment(true);

    try {
      const paymentId = `pay_sim_${Date.now()}`;
      await fetch("/api/payments/razorpay/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bookingCode: razorpayOrder.bookingCode,
          razorpay_order_id: razorpayOrder.orderId,
          razorpay_payment_id: paymentId,
        }),
      });

      router.push(`/booking/${razorpayOrder.bookingCode}`);
    } catch (err) {
      console.error("Simulation error:", err);
      router.push(`/booking/${razorpayOrder.bookingCode}`);
    } finally {
      setSimulatingPayment(false);
      setShowRazorpaySim(false);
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
              {vendor.name}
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
              <Star className="w-3.5 h-3.5 fill-[#222222] text-[#222222]" /> {vendor.rating.toFixed(2)}
            </span>
            <span>•</span>
            <a href="#reviews-section" className="underline font-semibold text-[#222222] cursor-pointer">
              {reviewsList.length > 0 ? reviewsList.length : vendor.reviews} verified reviews
            </a>
            <span>•</span>
            <span className="bg-[#F7F7F7] text-[#222222] font-bold px-2 py-0.5 rounded-md">
              {vendor.category}
            </span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5" /> {vendor.area}, {vendor.city}
            </span>
          </div>
        </div>

        {/* Airbnb 5-Photo Gallery Collage */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-2 rounded-3xl overflow-hidden h-[340px] sm:h-[420px]">
          <div
            className={`md:col-span-2 relative bg-gradient-to-tr ${vendor.gradient} flex items-end p-6`}
          >
            <span className="bg-white/90 backdrop-blur-xs text-[#222222] text-xs font-bold px-3 py-1.5 rounded-full shadow-xs">
              {vendor.photos[0]}
            </span>
          </div>

          <div className="hidden md:grid grid-rows-2 gap-2">
            <div className="bg-gradient-to-tr from-rose-100 to-amber-100 rounded-lg flex items-end p-4">
              <span className="text-[11px] font-semibold text-[#222222] bg-white/80 px-2 py-0.5 rounded-md">
                {vendor.photos[1]}
              </span>
            </div>
            <div className="bg-gradient-to-tr from-cyan-100 to-blue-200 rounded-lg flex items-end p-4">
              <span className="text-[11px] font-semibold text-[#222222] bg-white/80 px-2 py-0.5 rounded-md">
                {vendor.photos[2]}
              </span>
            </div>
          </div>

          <div className="hidden md:grid grid-rows-2 gap-2">
            <div className="bg-gradient-to-tr from-purple-100 to-pink-200 rounded-lg flex items-end p-4">
              <span className="text-[11px] font-semibold text-[#222222] bg-white/80 px-2 py-0.5 rounded-md">
                {vendor.photos[3]}
              </span>
            </div>
            <div className="bg-gradient-to-tr from-emerald-100 to-teal-200 rounded-lg flex items-end p-4">
              <span className="text-[11px] font-semibold text-[#222222] bg-white/80 px-2 py-0.5 rounded-md">
                {vendor.photos[4] || vendor.photos[0]}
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
                  Experience hosted by {vendor.hostName}
                </h2>
                <p className="text-xs text-[#717171] mt-0.5">
                  {vendor.staff.length} verified specialists • Instant confirmation • Protected slot lock
                </p>
              </div>
              <div className="h-14 w-14 rounded-full bg-[#FF385C] text-white flex items-center justify-center font-extrabold text-xl shadow-xs">
                {vendor.name[0]}
              </div>
            </div>

            {/* Description */}
            <div className="border-b border-[#EBEBEB] pb-6">
              <h3 className="text-lg font-extrabold text-[#222222] mb-2">About this destination</h3>
              <p className="text-xs text-[#717171] leading-relaxed">{vendor.description}</p>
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
                  <h4 className="font-bold text-sm text-[#222222]">Automated Turnaround Buffers</h4>
                  <p className="text-xs text-[#717171]">
                    Buffer periods are automatically scheduled after every reservation for resets and preparation.
                  </p>
                </div>
              </div>
            </div>

            {/* Services Menu Picker */}
            <div className="space-y-4 border-b border-[#EBEBEB] pb-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-extrabold text-[#222222]">Choose a Service / Option</h3>
                <span className="text-xs text-[#717171]">Select to configure slot</span>
              </div>

              <div className="space-y-3">
                {vendor.services.map((svc) => {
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
                          {svc.bufferMinutes > 0 && (
                            <>
                              <span>•</span>
                              <span>+{svc.bufferMinutes}m buffer</span>
                            </>
                          )}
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
              <h3 className="text-lg font-extrabold text-[#222222]">Assigned Specialists</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {vendor.staff.map((st) => {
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
                          <div className="font-bold text-xs text-[#222222] truncate">{st.name}</div>
                          <div className="text-[10px] text-[#717171] truncate">{st.role}</div>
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
                  <span className="text-xs text-[#717171]"> / slot</span>
                </div>
                <div className="flex items-center gap-1 text-xs font-semibold text-[#222222]">
                  <Star className="w-3.5 h-3.5 fill-[#222222]" /> {vendor.rating.toFixed(2)} • {reviewsList.length} reviews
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
                    {vendor.slots.map((slot) => {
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
                Zero cancellation fee up to 24 hours prior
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

        {/* Airbnb Style Reviews & Ratings Section */}
        <section id="reviews-section" className="border-t border-[#EBEBEB] pt-12 space-y-8">
          {/* Guest Favorite Banner */}
          <div className="border border-[#DDDDDD] rounded-3xl p-8 bg-gradient-to-b from-neutral-50/50 to-white flex flex-col md:flex-row items-center justify-between gap-6 text-center md:text-left">
            <div className="flex items-center gap-4">
              <div className="h-16 w-16 rounded-full bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-700">
                <Award className="w-8 h-8" />
              </div>
              <div>
                <div className="flex items-center gap-2 justify-center md:justify-start">
                  <span className="text-2xl font-extrabold text-[#222222]">Guest favorite</span>
                  <Sparkles className="w-5 h-5 text-amber-500 fill-amber-500" />
                </div>
                <p className="text-xs text-[#717171] mt-1 max-w-md">
                  One of the most loved businesses on Slotly based on genuine ratings, client reviews, and zero concurrency lockouts.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-8 border-t md:border-t-0 md:border-l border-[#EBEBEB] pt-4 md:pt-0 md:pl-8">
              <div className="text-center">
                <div className="text-3xl font-extrabold text-[#222222]">
                  {vendor.rating.toFixed(2)}
                </div>
                <div className="flex items-center justify-center mt-1">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star key={s} className="w-3.5 h-3.5 fill-[#222222] text-[#222222]" />
                  ))}
                </div>
              </div>

              <div className="text-center">
                <div className="text-3xl font-extrabold text-[#222222]">
                  {reviewsList.length}
                </div>
                <div className="text-[11px] font-bold text-[#717171] underline mt-1">
                  Reviews
                </div>
              </div>
            </div>
          </div>

          {/* Airbnb Category Rating Breakdown Bars */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 text-xs">
            <div className="p-3.5 rounded-2xl bg-[#F7F7F7] space-y-1">
              <span className="text-[#717171] text-[10px] font-bold uppercase tracking-wider block">Cleanliness</span>
              <div className="font-extrabold text-[#222222] text-sm">4.9</div>
              <div className="h-1 bg-neutral-200 rounded-full overflow-hidden">
                <div className="h-full bg-[#222222] w-[98%]"></div>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#F7F7F7] space-y-1">
              <span className="text-[#717171] text-[10px] font-bold uppercase tracking-wider block">Accuracy</span>
              <div className="font-extrabold text-[#222222] text-sm">5.0</div>
              <div className="h-1 bg-neutral-200 rounded-full overflow-hidden">
                <div className="h-full bg-[#222222] w-full"></div>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#F7F7F7] space-y-1">
              <span className="text-[#717171] text-[10px] font-bold uppercase tracking-wider block">Communication</span>
              <div className="font-extrabold text-[#222222] text-sm">4.9</div>
              <div className="h-1 bg-neutral-200 rounded-full overflow-hidden">
                <div className="h-full bg-[#222222] w-[98%]"></div>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#F7F7F7] space-y-1">
              <span className="text-[#717171] text-[10px] font-bold uppercase tracking-wider block">Location</span>
              <div className="font-extrabold text-[#222222] text-sm">4.8</div>
              <div className="h-1 bg-neutral-200 rounded-full overflow-hidden">
                <div className="h-full bg-[#222222] w-[96%]"></div>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#F7F7F7] space-y-1">
              <span className="text-[#717171] text-[10px] font-bold uppercase tracking-wider block">Specialist Skill</span>
              <div className="font-extrabold text-[#222222] text-sm">5.0</div>
              <div className="h-1 bg-neutral-200 rounded-full overflow-hidden">
                <div className="h-full bg-[#222222] w-full"></div>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#F7F7F7] space-y-1">
              <span className="text-[#717171] text-[10px] font-bold uppercase tracking-wider block">Value</span>
              <div className="font-extrabold text-[#222222] text-sm">4.9</div>
              <div className="h-1 bg-neutral-200 rounded-full overflow-hidden">
                <div className="h-full bg-[#222222] w-[98%]"></div>
              </div>
            </div>
          </div>

          {/* Reviews Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
            {reviewsList.map((rev) => (
              <div
                key={rev.id}
                className="p-6 rounded-3xl border border-[#DDDDDD] bg-white hover:border-[#717171] transition-colors space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div
                      className={`h-10 w-10 rounded-full ${rev.avatarBg || "bg-[#222222]"} text-white flex items-center justify-center font-bold text-xs`}
                    >
                      {rev.author[0]}
                    </div>
                    <div>
                      <div className="font-extrabold text-sm text-[#222222]">{rev.author}</div>
                      <div className="text-[11px] text-[#717171] flex items-center gap-1.5">
                        <span>{rev.date}</span>
                        <span>•</span>
                        <span className="text-emerald-700 font-semibold flex items-center gap-0.5">
                          <CheckCircle2 className="w-3 h-3" /> Verified client
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-0.5">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star
                        key={s}
                        className={`w-3.5 h-3.5 ${
                          s <= rev.rating ? "fill-[#222222] text-[#222222]" : "text-neutral-200"
                        }`}
                      />
                    ))}
                  </div>
                </div>

                <p className="text-xs text-[#222222] leading-relaxed font-normal">
                  {rev.comment}
                </p>
              </div>
            ))}
          </div>
        </section>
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
                className="text-[#717171] hover:text-[#222222] p-1.5 rounded-full hover:bg-[#F7F7F7] transition-colors cursor-pointer"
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

              {/* Promo Coupon / Discount Code (Section 5.2 Phase 2) */}
              <div className="pt-2 border-t border-[#EBEBEB] space-y-2">
                <label className="text-[10px] font-extrabold uppercase tracking-wider text-[#717171] block">
                  Promo / Coupon Code
                </label>
                {appliedCoupon ? (
                  <div className="flex items-center justify-between p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs">
                    <div className="flex items-center gap-1.5 font-bold text-emerald-800">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>{appliedCoupon.code} (-₹{appliedCoupon.discount})</span>
                      <span className="text-[10px] font-normal text-emerald-700">({appliedCoupon.label})</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setAppliedCoupon(null)}
                      className="text-emerald-700 hover:text-red-600 text-xs font-bold px-2 py-0.5 cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      placeholder="e.g. WELCOME20 or SLOTLY50"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value)}
                      className="flex-1 h-10 px-3 rounded-xl border border-[#B0B0B0] text-xs font-semibold uppercase text-[#222222]"
                    />
                    <button
                      type="button"
                      onClick={handleApplyCoupon}
                      className="h-10 px-4 rounded-xl bg-[#222222] hover:bg-black text-white text-xs font-bold cursor-pointer"
                    >
                      Apply
                    </button>
                  </div>
                )}
                {couponError && (
                  <p className="text-[11px] text-red-600 font-medium">{couponError}</p>
                )}
              </div>

              {/* Total & Submit */}
              <div className="pt-4 border-t border-[#EBEBEB] flex items-center justify-between">
                <div>
                  <span className="text-[10px] uppercase font-bold text-[#717171] block">
                    Amount Payable
                  </span>
                  <div className="flex items-baseline gap-2">
                    <span className="text-xl font-extrabold text-[#222222]">
                      ₹{appliedCoupon ? Math.max(0, selectedService.price - appliedCoupon.discount) : selectedService.price}
                    </span>
                    {appliedCoupon && (
                      <span className="text-xs text-[#717171] line-through">
                        ₹{selectedService.price}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowCheckout(false)}
                    className="h-10 px-4 rounded-full border border-[#DDDDDD] hover:bg-[#F7F7F7] text-xs font-bold text-[#222222] cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="h-11 px-6 rounded-full bg-gradient-to-r from-[#E61E4D] via-[#E31C5F] to-[#D70466] hover:opacity-95 text-white font-extrabold text-xs shadow-md disabled:opacity-50 cursor-pointer"
                  >
                    {loading ? "Processing..." : paymentMode === "online" ? "Proceed to Payment" : "Confirm Reservation"}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Razorpay Interactive Test Sandbox Modal (Fallback Simulator) */}
      {showRazorpaySim && razorpayOrder && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-[#DDDDDD] w-full max-w-md overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-150">
            {/* Header with Razorpay Blue Badge */}
            <div className="bg-[#02042B] text-white p-5 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-xl bg-blue-600 flex items-center justify-center font-extrabold text-sm text-white shadow-xs">
                  ₹
                </div>
                <div>
                  <div className="text-xs font-extrabold tracking-wide uppercase text-blue-400">
                    Razorpay Gateway (Test Mode)
                  </div>
                  <div className="text-sm font-bold text-white">
                    {vendor.name}
                  </div>
                </div>
              </div>

              <button
                onClick={() => setShowRazorpaySim(false)}
                className="text-neutral-400 hover:text-white p-1 rounded-full cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              {/* Amount Capsule */}
              <div className="p-4 rounded-2xl bg-[#F7F7F7] border border-[#EBEBEB] flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-extrabold uppercase text-[#717171] block">
                    Total Amount Due
                  </span>
                  <span className="text-2xl font-extrabold text-[#222222]">
                    ₹{(razorpayOrder.amountPaise / 100).toLocaleString("en-IN")}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                  <Lock className="w-3 h-3" /> 256-bit Encrypted
                </div>
              </div>

              {/* Payment Method Selector */}
              <div>
                <label className="text-[10px] font-extrabold uppercase tracking-wider text-[#717171] block mb-2">
                  Select Test Payment Method
                </label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setSimPaymentMethod("upi")}
                    className={`p-3 rounded-xl border text-center transition-all cursor-pointer ${
                      simPaymentMethod === "upi"
                        ? "border-[#02042B] bg-[#02042B] text-white shadow-xs"
                        : "border-[#DDDDDD] text-[#717171] hover:border-black"
                    }`}
                  >
                    <Smartphone className="w-4 h-4 mx-auto mb-1" />
                    <span className="text-[11px] font-bold block">UPI / QR</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSimPaymentMethod("card")}
                    className={`p-3 rounded-xl border text-center transition-all cursor-pointer ${
                      simPaymentMethod === "card"
                        ? "border-[#02042B] bg-[#02042B] text-white shadow-xs"
                        : "border-[#DDDDDD] text-[#717171] hover:border-black"
                    }`}
                  >
                    <CreditCard className="w-4 h-4 mx-auto mb-1" />
                    <span className="text-[11px] font-bold block">Card</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSimPaymentMethod("netbanking")}
                    className={`p-3 rounded-xl border text-center transition-all cursor-pointer ${
                      simPaymentMethod === "netbanking"
                        ? "border-[#02042B] bg-[#02042B] text-white shadow-xs"
                        : "border-[#DDDDDD] text-[#717171] hover:border-black"
                    }`}
                  >
                    <Building className="w-4 h-4 mx-auto mb-1" />
                    <span className="text-[11px] font-bold block">NetBanking</span>
                  </button>
                </div>
              </div>

              {/* Method preview */}
              <div className="p-3.5 rounded-2xl bg-blue-50/60 border border-blue-100 flex items-center gap-3 text-xs text-blue-900">
                <QrCode className="w-5 h-5 text-blue-700 shrink-0" />
                <div>
                  <span className="font-bold block">Instant Test Authorization</span>
                  <span className="text-[11px] text-blue-700">
                    Simulates instant Razorpay UPI & Webhook capture. No real funds deducted.
                  </span>
                </div>
              </div>

              {/* Actions */}
              <div className="pt-2 space-y-2">
                <button
                  type="button"
                  onClick={handleCompleteSimulatedPayment}
                  disabled={simulatingPayment}
                  className="w-full h-12 rounded-full bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 hover:opacity-95 text-white font-extrabold text-xs shadow-md transition-all cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  <Lock className="w-3.5 h-3.5" />
                  {simulatingPayment ? "Authorizing Payment..." : `Authorize ₹${(razorpayOrder.amountPaise / 100).toLocaleString("en-IN")}`}
                </button>

                <button
                  type="button"
                  onClick={() => setShowRazorpaySim(false)}
                  className="w-full h-10 rounded-full border border-[#DDDDDD] hover:bg-[#F7F7F7] text-[#717171] text-xs font-bold transition-colors cursor-pointer"
                >
                  Cancel Payment
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
