"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { Navbar } from "@/components/navbar";
import {
  CheckCircle2,
  Calendar,
  User,
  ShieldCheck,
  ArrowRight,
  Building,
  Star,
  Send,
  MessageSquare,
  Share2,
  Clock,
  Sparkles,
  QrCode,
  X,
  AlertCircle,
  RefreshCw,
  FileText,
} from "lucide-react";

interface BookingDetail {
  id: string;
  code: string;
  startsAt: string;
  endsAt: string;
  status: "confirmed" | "cancelled" | "completed" | "pending";
  paymentMode: string;
  pricePaise: number;
  createdAt: string;
  vendorName: string;
  vendorAddress: string;
  vendorCity: string;
  serviceName: string;
  staffName: string;
}

interface ExistingReview {
  id: string;
  rating: number;
  comment: string;
  createdAt: string;
}

const AVAILABLE_SLOTS = [
  "09:00 AM",
  "10:00 AM",
  "11:30 AM",
  "01:30 PM",
  "03:00 PM",
  "04:30 PM",
  "05:30 PM",
];

export default function BookingConfirmationPage() {
  const params = useParams();
  const code = (params?.code as string) || "SLOT-98421";

  const [booking, setBooking] = useState<BookingDetail | null>(null);
  const [review, setReview] = useState<ExistingReview | null>(null);
  const [status, setStatus] = useState<"confirmed" | "cancelled">("confirmed");
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);

  // Live countdown / time calculation
  const [countdownText, setCountdownText] = useState("");

  // Reschedule Modal States
  const [showRescheduleModal, setShowRescheduleModal] = useState(false);
  const [rescheduleDate, setRescheduleDate] = useState("");
  const [rescheduleSlot, setRescheduleSlot] = useState("10:00 AM");
  const [rescheduling, setRescheduling] = useState(false);
  const [rescheduleSuccessMsg, setRescheduleSuccessMsg] = useState("");
  const [rescheduleError, setRescheduleError] = useState("");

  // Review form states
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewSuccess, setReviewSuccess] = useState(false);
  const [reviewError, setReviewError] = useState("");

  useEffect(() => {
    async function loadBookingPass() {
      try {
        const res = await fetch(`/api/bookings/detail?code=${code}`);
        if (res.ok) {
          const data = await res.json();
          if (data.booking) {
            setBooking(data.booking);
            setStatus(data.booking.status === "cancelled" ? "cancelled" : "confirmed");
            updateCountdown(data.booking.startsAt);
          }
          if (data.review) {
            setReview(data.review);
          }
        }
      } catch (err) {
        console.error("Failed to load booking details:", err);
      } finally {
        setLoading(false);
      }
    }

    loadBookingPass();
  }, [code]);

  function updateCountdown(targetTimeStr: string) {
    if (!targetTimeStr) return;
    const target = new Date(targetTimeStr).getTime();
    const now = new Date().getTime();
    const diffMs = target - now;

    if (diffMs <= 0) {
      setCountdownText("Appointment time has arrived");
    } else {
      const hours = Math.floor(diffMs / (1000 * 60 * 60));
      const mins = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
      if (hours > 24) {
        const days = Math.floor(hours / 24);
        setCountdownText(`Starts in ${days} day${days > 1 ? "s" : ""}`);
      } else {
        setCountdownText(`Starts in ${hours}h ${mins}m`);
      }
    }
  }

  async function handleCancelBooking() {
    if (!confirm("Are you sure you want to cancel this reservation? Your slot will be released.")) {
      return;
    }

    setCancelling(true);
    try {
      const res = await fetch("/api/bookings/cancel", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      });
      if (res.ok) {
        setStatus("cancelled");
      }
    } catch (err) {
      console.error("Failed to cancel", err);
    } finally {
      setCancelling(false);
    }
  }

  async function handleConfirmReschedule(e: React.FormEvent) {
    e.preventDefault();
    if (!rescheduleDate) {
      setRescheduleError("Please select a new date.");
      return;
    }

    setRescheduling(true);
    setRescheduleError("");
    setRescheduleSuccessMsg("");

    try {
      const res = await fetch("/api/bookings/reschedule", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code,
          newDate: rescheduleDate,
          newTimeSlot: rescheduleSlot,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setRescheduleError(data.error || "Failed to reschedule. Please pick another slot.");
      } else {
        if (booking && data.newStartsAt) {
          setBooking({
            ...booking,
            startsAt: data.newStartsAt,
            endsAt: data.newEndsAt,
          });
          updateCountdown(data.newStartsAt);
        }
        setRescheduleSuccessMsg(
          `Rescheduled to ${new Date(data.newStartsAt).toLocaleDateString("en-IN", {
            weekday: "short",
            month: "short",
            day: "numeric",
          })} at ${rescheduleSlot}!`
        );
        setTimeout(() => {
          setShowRescheduleModal(false);
          setRescheduleSuccessMsg("");
        }, 1800);
      }
    } catch (err) {
      setRescheduleError("Network error. Please try again.");
    } finally {
      setRescheduling(false);
    }
  }

  function handleShareWhatsApp() {
    const venueName = booking?.vendorName || "Slotly Partner Venue";
    const address = booking?.vendorAddress || "Bangalore";
    const service = booking?.serviceName || "Appointment";
    const specialist = booking?.staffName || "Specialist";
    const dateFormatted = booking?.startsAt
      ? new Date(booking.startsAt).toLocaleString("en-IN", {
          dateStyle: "medium",
          timeStyle: "short",
        })
      : "Upcoming";

    const passUrl = typeof window !== "undefined" ? window.location.href : `https://slotly-ashen.vercel.app/booking/${code}`;

    const text = encodeURIComponent(
      `🎟️ *Slotly Digital Reservation Pass*\n\n` +
      `*Reference:* ${code}\n` +
      `*Venue:* ${venueName} (${address})\n` +
      `*Service:* ${service}\n` +
      `*Specialist:* ${specialist}\n` +
      `*Scheduled:* ${dateFormatted}\n\n` +
      `👉 *Live Pass & Directions:* ${passUrl}`
    );

    window.open(`https://wa.me/?text=${text}`, "_blank");
  }

  async function handleSubmitReview(e: React.FormEvent) {
    e.preventDefault();
    if (!comment.trim()) {
      setReviewError("Please provide a short feedback review.");
      return;
    }

    setSubmittingReview(true);
    setReviewError("");

    try {
      const res = await fetch("/api/bookings/review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bookingCode: code,
          rating,
          comment: comment.trim(),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setReviewError(data.error || "Failed to submit review.");
      } else {
        setReview({
          id: data.review.id,
          rating,
          comment: comment.trim(),
          createdAt: new Date().toISOString(),
        });
        setReviewSuccess(true);
      }
    } catch (err) {
      console.error("Review submission error:", err);
      setReviewError("Could not submit review. Please try again.");
    } finally {
      setSubmittingReview(false);
    }
  }

  // Pre-fill tomorrow as default reschedule date
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const minDateStr = tomorrow.toISOString().split("T")[0];

  return (
    <div className="min-h-screen bg-[#F7F7F7] text-[#222222] font-sans antialiased">
      <Navbar />

      <main className="max-w-2xl mx-auto px-4 sm:px-6 py-12 space-y-8">
        {/* Pass Header Banner */}
        <div className="bg-white rounded-3xl border border-[#DDDDDD] p-8 text-center shadow-xs space-y-4 relative overflow-hidden">
          {/* Status Badge */}
          <div
            className={`h-16 w-16 rounded-full mx-auto flex items-center justify-center shadow-xs transition-colors ${
              status === "cancelled"
                ? "bg-red-50 text-red-600"
                : "bg-emerald-50 text-emerald-600"
            }`}
          >
            <CheckCircle2 className="w-9 h-9 stroke-[2.5]" />
          </div>

          <div>
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#717171] block">
              Digital Verified Pass
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#222222] mt-1">
              {status === "cancelled" ? "Reservation Cancelled" : "You're all set!"}
            </h1>
            <p className="text-xs text-[#717171] mt-1">
              {status === "cancelled"
                ? "This booking has been cancelled and the slot concurrency lock has been released."
                : "Show this pass upon arrival at the venue or present the reference code."}
            </p>
          </div>

          {/* Reference Pill with Pulsing Live Status */}
          <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#F7F7F7] border border-[#DDDDDD] font-mono text-xs font-bold text-[#222222]">
              <span>Code:</span>
              <span className={status === "cancelled" ? "line-through text-[#717171]" : "text-[#FF385C]"}>
                {code}
              </span>
            </div>

            {status === "confirmed" && countdownText && (
              <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-bold">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span>{countdownText}</span>
              </div>
            )}
          </div>
        </div>

        {/* Live Appointment Progress Stepper */}
        {status === "confirmed" && (
          <div className="bg-white rounded-3xl border border-[#DDDDDD] p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-[#EBEBEB] pb-3">
              <span className="text-xs font-extrabold uppercase tracking-wider text-[#717171] flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-[#FF385C]" /> Live Appointment Progression
              </span>
              <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                Active Reservation
              </span>
            </div>

            <div className="grid grid-cols-4 gap-2 pt-2">
              {/* Step 1 */}
              <div className="text-center space-y-1.5">
                <div className="h-8 w-8 rounded-full bg-emerald-600 text-white font-extrabold text-xs flex items-center justify-center mx-auto shadow-xs">
                  ✓
                </div>
                <div className="text-[11px] font-bold text-[#222222] leading-tight">Confirmed</div>
                <div className="text-[10px] text-[#717171]">Payment verified</div>
              </div>

              {/* Step 2 */}
              <div className="text-center space-y-1.5">
                <div className="h-8 w-8 rounded-full bg-[#222222] text-white font-extrabold text-xs flex items-center justify-center mx-auto shadow-xs">
                  2
                </div>
                <div className="text-[11px] font-bold text-[#222222] leading-tight">Specialist</div>
                <div className="text-[10px] text-[#717171]">
                  {booking?.staffName?.split(" ")[0] || "Assigned"} ready
                </div>
              </div>

              {/* Step 3 */}
              <div className="text-center space-y-1.5">
                <div className="h-8 w-8 rounded-full bg-amber-100 text-amber-900 font-extrabold text-xs flex items-center justify-center mx-auto border border-amber-300">
                  3
                </div>
                <div className="text-[11px] font-bold text-amber-900 leading-tight">Check-in</div>
                <div className="text-[10px] text-[#717171]">Ready for arrival</div>
              </div>

              {/* Step 4 */}
              <div className="text-center space-y-1.5 opacity-60">
                <div className="h-8 w-8 rounded-full bg-[#F7F7F7] text-[#717171] font-bold text-xs flex items-center justify-center mx-auto border border-[#DDDDDD]">
                  4
                </div>
                <div className="text-[11px] font-bold text-[#717171] leading-tight">Review</div>
                <div className="text-[10px] text-[#717171]">Post treatment</div>
              </div>
            </div>
          </div>
        )}

        {/* Appointment Breakdown Card */}
        <div className="bg-white rounded-3xl border border-[#DDDDDD] p-6 sm:p-8 space-y-6 shadow-xs">
          <div className="flex items-center justify-between border-b border-[#EBEBEB] pb-4">
            <h2 className="font-extrabold text-base text-[#222222]">
              Appointment Breakdown
            </h2>
            <span
              className={`text-[11px] font-extrabold px-3 py-1 rounded-full uppercase tracking-wider ${
                status === "cancelled"
                  ? "bg-red-50 text-red-800 border border-red-200"
                  : "bg-emerald-50 text-emerald-800 border border-emerald-200"
              }`}
            >
              {status}
            </span>
          </div>

          {loading ? (
            <div className="space-y-4 animate-pulse">
              <div className="h-6 bg-neutral-100 rounded-md w-3/4"></div>
              <div className="h-6 bg-neutral-100 rounded-md w-1/2"></div>
              <div className="h-6 bg-neutral-100 rounded-md w-2/3"></div>
            </div>
          ) : (
            <div className="space-y-4 text-xs">
              <div className="flex items-start justify-between py-2 border-b border-[#F7F7F7]">
                <span className="text-[#717171] font-medium flex items-center gap-2">
                  <Building className="w-4 h-4 text-[#717171]" /> Business & Venue
                </span>
                <div className="text-right">
                  <span className="font-bold text-[#222222] block">
                    {booking?.vendorName || "Aura Luxury Hair Lounge & Spa"}
                  </span>
                  <span className="text-[#717171] text-[11px]">
                    {booking?.vendorAddress || "Indiranagar 100ft Road, Bangalore"}
                  </span>
                </div>
              </div>

              <div className="flex items-start justify-between py-2 border-b border-[#F7F7F7]">
                <span className="text-[#717171] font-medium flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-[#717171]" /> Service & Time
                </span>
                <div className="text-right">
                  <span className="font-bold text-[#222222] block">
                    {booking?.serviceName || "Signature Appointment"}
                  </span>
                  <span className="text-emerald-700 font-semibold text-[11px] block">
                    {booking?.startsAt
                      ? new Date(booking.startsAt).toLocaleString("en-IN", {
                          dateStyle: "full",
                          timeStyle: "short",
                        })
                      : "Upcoming reservation slot"}
                  </span>
                </div>
              </div>

              <div className="flex items-start justify-between py-2 border-b border-[#F7F7F7]">
                <span className="text-[#717171] font-medium flex items-center gap-2">
                  <User className="w-4 h-4 text-[#717171]" /> Assigned Specialist
                </span>
                <span className="font-bold text-[#222222]">
                  {booking?.staffName || "Verified Specialist"}
                </span>
              </div>

              <div className="flex items-start justify-between py-2 border-b border-[#F7F7F7]">
                <span className="text-[#717171] font-medium flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" /> Slot Concurrency
                </span>
                <span className="text-emerald-800 font-bold bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                  {status === "cancelled" ? "Lock released" : "Postgres exclusion lock confirmed"}
                </span>
              </div>

              <div className="flex items-start justify-between py-3 pt-4 border-t border-[#EBEBEB] text-sm">
                <div>
                  <span className="font-extrabold text-[#222222] block">
                    {booking?.paymentMode === "online" ? "Total Paid" : "Total Due"}
                  </span>
                  <span className="text-[11px] text-[#717171] flex items-center gap-1 mt-0.5">
                    {booking?.paymentMode === "online" ? (
                      <span className="text-emerald-700 font-bold flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Paid Online via Razorpay
                      </span>
                    ) : (
                      <span>Pay at Venue (Cash / UPI in store)</span>
                    )}
                  </span>
                </div>
                <span className="font-extrabold text-[#222222] text-base">
                  ₹{booking ? (booking.pricePaise / 100).toLocaleString("en-IN") : "499"}
                </span>
              </div>
            </div>
          )}

          {/* Action Buttons: WhatsApp Share, Calendar, Reschedule, Cancel */}
          <div className="space-y-3 pt-2">
            {/* Primary Row: WhatsApp Share, Calendar, and Tax Invoice */}
            {status === "confirmed" && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <button
                  onClick={handleShareWhatsApp}
                  className="h-12 px-3 rounded-xl bg-[#25D366] hover:bg-[#20ba5a] text-white text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer shadow-xs"
                >
                  <Share2 className="w-4 h-4" /> Share via WhatsApp
                </button>

                <a
                  href={`/api/bookings/ics?code=${code}`}
                  download={`${code}.ics`}
                  className="h-12 px-3 rounded-xl border border-[#DDDDDD] bg-white hover:bg-[#F7F7F7] text-[#222222] text-xs font-bold transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-xs"
                >
                  <Calendar className="w-4 h-4 text-[#717171]" /> Calendar (.ics)
                </a>

                <a
                  href={`/api/bookings/invoice?code=${code}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="h-12 px-3 rounded-xl border border-[#DDDDDD] bg-white hover:bg-[#F7F7F7] text-[#222222] text-xs font-bold transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-xs"
                >
                  <FileText className="w-4 h-4 text-[#FF385C]" /> Tax Invoice (PDF)
                </a>
              </div>
            )}

            {/* Secondary Row: Explore, Reschedule, Cancel */}
            <div className="flex flex-col sm:flex-row items-center gap-3">
              <Link
                href="/"
                className="w-full sm:flex-1 h-11 rounded-xl bg-[#222222] hover:bg-black text-white text-xs font-bold transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-xs"
              >
                Explore More Services <ArrowRight className="w-3.5 h-3.5" />
              </Link>

              {status === "confirmed" && (
                <button
                  onClick={() => {
                    setRescheduleDate(minDateStr);
                    setShowRescheduleModal(true);
                  }}
                  className="w-full sm:w-auto h-11 px-5 rounded-xl border border-[#DDDDDD] hover:bg-[#F7F7F7] text-[#222222] text-xs font-bold transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5 text-[#717171]" /> Reschedule Slot
                </button>
              )}

              {status === "confirmed" && (
                <button
                  onClick={handleCancelBooking}
                  disabled={cancelling}
                  className="w-full sm:w-auto h-11 px-5 rounded-xl border border-red-200 hover:bg-red-50 text-red-600 text-xs font-bold transition-colors flex items-center justify-center cursor-pointer disabled:opacity-50"
                >
                  {cancelling ? "Cancelling..." : "Cancel"}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Customer Review Section (Airbnb Verified Stay Review) */}
        {status === "confirmed" && (
          <div className="bg-white rounded-3xl border border-[#DDDDDD] p-6 sm:p-8 space-y-6 shadow-xs">
            <div className="flex items-center gap-3 border-b border-[#EBEBEB] pb-4">
              <div className="h-10 w-10 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center">
                <MessageSquare className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-extrabold text-base text-[#222222]">
                  Verified Customer Review
                </h3>
                <p className="text-xs text-[#717171]">
                  Share your experience at {booking?.vendorName || "this venue"} with fellow customers
                </p>
              </div>
            </div>

            {review ? (
              <div className="p-5 rounded-2xl bg-[#F7F7F7] border border-[#EBEBEB] space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={`w-4 h-4 ${
                          star <= review.rating
                            ? "fill-[#FF385C] text-[#FF385C]"
                            : "text-[#DDDDDD]"
                        }`}
                      />
                    ))}
                    <span className="ml-2 font-bold text-xs text-[#222222]">
                      {review.rating}.0 / 5.0
                    </span>
                  </div>
                  <span className="text-[11px] text-[#717171]">Verified Booking</span>
                </div>
                <p className="text-xs text-[#222222] italic font-medium leading-relaxed">
                  &ldquo;{review.comment}&rdquo;
                </p>
                <div className="text-[10px] text-[#717171] font-semibold pt-1">
                  Thank you! Your verified review is published on the storefront.
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmitReview} className="space-y-4">
                {reviewSuccess && (
                  <div className="p-3 rounded-xl bg-emerald-50 text-emerald-800 text-xs border border-emerald-200">
                    Review submitted successfully!
                  </div>
                )}
                {reviewError && (
                  <div className="p-3 rounded-xl bg-red-50 text-red-700 text-xs border border-red-200">
                    {reviewError}
                  </div>
                )}

                {/* Star Picker */}
                <div>
                  <label className="text-[10px] font-extrabold uppercase tracking-wider text-[#717171] block mb-1.5">
                    Your Rating
                  </label>
                  <div className="flex items-center gap-2">
                    {[1, 2, 3, 4, 5].map((star) => {
                      const isActive = (hoverRating || rating) >= star;
                      return (
                        <button
                          key={star}
                          type="button"
                          onMouseEnter={() => setHoverRating(star)}
                          onMouseLeave={() => setHoverRating(0)}
                          onClick={() => setRating(star)}
                          className="p-1 cursor-pointer transition-transform hover:scale-110"
                        >
                          <Star
                            className={`w-6 h-6 ${
                              isActive
                                ? "fill-[#FF385C] text-[#FF385C]"
                                : "text-[#DDDDDD] hover:text-[#FF385C]"
                            }`}
                          />
                        </button>
                      );
                    })}
                    <span className="ml-2 text-xs font-extrabold text-[#222222]">
                      {rating} of 5 stars
                    </span>
                  </div>
                </div>

                {/* Comment Textarea */}
                <div>
                  <label className="text-[10px] font-extrabold uppercase tracking-wider text-[#717171] block mb-1.5">
                    Your Review Feedback
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Tell other customers about the staff expertise, facility cleanliness, and overall experience..."
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    required
                    className="w-full p-3.5 rounded-2xl border border-[#B0B0B0] focus:border-black outline-none text-xs font-medium text-[#222222] resize-none"
                  />
                </div>

                {/* Submit Button */}
                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={submittingReview}
                    className="h-11 px-6 rounded-full bg-[#FF385C] hover:bg-[#E00B41] text-white text-xs font-extrabold shadow-md transition-all cursor-pointer flex items-center gap-2 disabled:opacity-50"
                  >
                    <Send className="w-3.5 h-3.5" />
                    {submittingReview ? "Submitting..." : "Submit Verified Review"}
                  </button>
                </div>
              </form>
            )}
          </div>
        )}
      </main>

      {/* Reschedule Modal */}
      {showRescheduleModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-[#DDDDDD] w-full max-w-md overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-150">
            <div className="px-6 py-4 border-b border-[#EBEBEB] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <RefreshCw className="w-4 h-4 text-[#FF385C]" />
                <h2 className="font-extrabold text-base text-[#222222]">Reschedule Appointment</h2>
              </div>
              <button
                onClick={() => setShowRescheduleModal(false)}
                className="text-[#717171] hover:text-[#222222] p-1.5 rounded-full hover:bg-[#F7F7F7] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleConfirmReschedule} className="p-6 space-y-4">
              {rescheduleSuccessMsg && (
                <div className="p-3 rounded-xl bg-emerald-50 text-emerald-800 text-xs border border-emerald-200 font-bold flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  {rescheduleSuccessMsg}
                </div>
              )}

              {rescheduleError && (
                <div className="p-3 rounded-xl bg-red-50 text-red-700 text-xs border border-red-200">
                  {rescheduleError}
                </div>
              )}

              <div className="space-y-1">
                <label className="text-[10px] font-extrabold uppercase tracking-wider text-[#717171] block">
                  Select New Date
                </label>
                <input
                  type="date"
                  min={minDateStr}
                  value={rescheduleDate}
                  onChange={(e) => setRescheduleDate(e.target.value)}
                  required
                  className="w-full h-11 px-4 rounded-xl border border-[#B0B0B0] text-xs font-semibold text-[#222222] cursor-pointer"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-extrabold uppercase tracking-wider text-[#717171] block">
                  Select Time Slot
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {AVAILABLE_SLOTS.map((slot) => (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => setRescheduleSlot(slot)}
                      className={`py-2.5 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                        rescheduleSlot === slot
                          ? "bg-[#222222] text-white border-[#222222]"
                          : "border-[#DDDDDD] bg-white text-[#222222] hover:bg-[#F7F7F7]"
                      }`}
                    >
                      {slot}
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-3 rounded-xl bg-[#F7F7F7] border border-[#EBEBEB] text-[11px] text-[#717171] leading-relaxed">
                Free Rescheduling: No extra fee. Your previous slot will be released back to the marketplace immediately.
              </div>

              <div className="pt-2 flex items-center justify-end gap-2 border-t border-[#EBEBEB]">
                <button
                  type="button"
                  onClick={() => setShowRescheduleModal(false)}
                  className="h-10 px-4 rounded-full border border-[#DDDDDD] text-xs font-bold cursor-pointer"
                >
                  Close
                </button>
                <button
                  type="submit"
                  disabled={rescheduling}
                  className="h-10 px-6 rounded-full bg-[#FF385C] hover:bg-[#E00B41] text-white text-xs font-bold transition-all cursor-pointer disabled:opacity-50"
                >
                  {rescheduling ? "Updating Slot..." : "Confirm Reschedule"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
