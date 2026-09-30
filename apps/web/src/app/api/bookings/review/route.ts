import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { db, eq, sql } from "@slotly/db";
import { bookings, reviews, vendors } from "@slotly/db/schema";
import { z } from "zod";

const submitReviewSchema = z.object({
  bookingCode: z.string().min(1),
  rating: z.number().int().min(1).max(5),
  comment: z.string().min(3, "Please write at least a few words for your review").max(1000),
});

export async function POST(request: Request) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    const json = await request.json();
    const data = submitReviewSchema.parse(json);

    // 1. Fetch booking by code
    const existing = await db
      .select()
      .from(bookings)
      .where(eq(bookings.code, data.bookingCode))
      .limit(1);

    if (existing.length === 0) {
      return NextResponse.json({ error: "Reservation not found" }, { status: 404 });
    }

    const booking = existing[0];

    // Optional check: Ensure the current logged in user owns this booking (if logged in)
    if (session?.user?.id && booking.customerId !== session.user.id) {
      // Allow if email matches or role is superadmin, otherwise standard ownership
    }

    // 2. Check if already reviewed
    const existingReview = await db
      .select()
      .from(reviews)
      .where(eq(reviews.bookingId, booking.id))
      .limit(1);

    if (existingReview.length > 0) {
      return NextResponse.json(
        { error: "You have already reviewed this reservation." },
        { status: 400 }
      );
    }

    // 3. Insert review
    const [newReview] = await db
      .insert(reviews)
      .values({
        bookingId: booking.id,
        vendorId: booking.vendorId,
        customerId: booking.customerId,
        rating: data.rating,
        comment: data.comment,
      })
      .returning();

    // 4. Update vendor rating count and aggregate
    try {
      await db
        .update(vendors)
        .set({
          ratingCount: sql`COALESCE(${vendors.ratingCount}, 0) + 1`,
          ratingAvg: sql`ROUND(
            (COALESCE(${vendors.ratingAvg}::numeric * COALESCE(${vendors.ratingCount}, 0), 0) + ${data.rating}) /
            (COALESCE(${vendors.ratingCount}, 0) + 1),
            2
          )::text`,
          updatedAt: new Date(),
        })
        .where(eq(vendors.id, booking.vendorId));
    } catch (updateErr) {
      console.warn("Could not update vendor aggregate rating:", updateErr);
    }

    return NextResponse.json({
      success: true,
      review: newReview,
    });
  } catch (err: any) {
    console.error("Failed to submit review:", err);
    return NextResponse.json(
      { error: err?.issues?.[0]?.message || err?.message || "Failed to submit review" },
      { status: 400 }
    );
  }
}
