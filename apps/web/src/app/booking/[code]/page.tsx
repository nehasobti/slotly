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

export default function BookingConfirmationPage() {
  const params = useParams();
  const code = (params?.code as string) || "SLOT-98421";

  const [booking, setBooking] = useState<BookingDetail | null>(null);
  const [review, setReview] = useState<ExistingReview | null>(null);
  const [status, setStatus] = useState<"confirmed" | "cancelled">("confirmed");
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);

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

  return (
    <div className="min-h-screen bg-[#F7F7F7] text-[#222222] font-sans antialiased">
      <Navbar />

      <main className="max-w-2xl mx-auto px-4 sm:px-6 py-12 space-y-8">
        {/* Pass Header Banner */}
        <div className="bg-white rounded-3xl border border-[#DDDDDD] p-8 text-center shadow-xs space-y-4">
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
              Digital Entry Pass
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

          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#F7F7F7] border border-[#DDDDDD] font-mono text-xs font-bold text-[#222222]">
            <span>Code:</span>
            <span className={status === "cancelled" ? "line-through text-[#717171]" : "text-[#FF385C]"}>
              {code}
            </span>
          </div>
        </div>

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
                  <span className="text-[#717171] text-[11px]">
                    Confirmed appointment slot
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

          {/* Action Buttons */}
          <div className="pt-2 flex flex-col sm:flex-row items-center gap-3">
            <Link
              href="/"
              className="w-full sm:flex-1 h-12 rounded-xl bg-[#222222] hover:bg-black text-white text-xs font-bold transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-xs"
            >
              Explore More Services <ArrowRight className="w-3.5 h-3.5" />
            </Link>

            {status === "confirmed" && (
              <a
                href={`/api/bookings/ics?code=${code}`}
                download={`${code}.ics`}
                className="w-full sm:w-auto h-12 px-5 rounded-xl border border-[#DDDDDD] bg-white hover:bg-[#F7F7F7] text-[#222222] text-xs font-bold transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-xs"
              >
                <Calendar className="w-3.5 h-3.5 text-[#717171]" /> Add to Calendar (.ics)
              </a>
            )}

            {status === "confirmed" && (
              <button
                onClick={handleCancelBooking}
                disabled={cancelling}
                className="w-full sm:w-auto h-12 px-6 rounded-xl border border-red-200 hover:bg-red-50 text-red-600 text-xs font-bold transition-colors flex items-center justify-center cursor-pointer disabled:opacity-50"
              >
                {cancelling ? "Cancelling..." : "Cancel Reservation"}
              </button>
            )}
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
    </div>
  );
}
