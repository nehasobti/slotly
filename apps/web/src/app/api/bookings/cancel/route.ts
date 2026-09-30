import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { db, eq } from "@slotly/db";
import { bookings } from "@slotly/db/schema";
import { canCancel, calculateRefundAmount } from "@slotly/core";
import { sendBookingCancellationEmail } from "@/lib/email";
import { z } from "zod";

const cancelSchema = z.object({
  code: z.string(),
  reason: z.string().optional(),
});

export async function POST(request: Request) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    const json = await request.json();
    const data = cancelSchema.parse(json);

    // 1. Fetch booking by reference code
    const existing = await db
      .select()
      .from(bookings)
      .where(eq(bookings.code, data.code))
      .limit(1);

    if (existing.length === 0) {
      return NextResponse.json({ error: "Reservation not found" }, { status: 404 });
    }

    const booking = existing[0];

    // 2. Perform core cancellation validity check
    const now = new Date();
    const isEligible = canCancel(
      {
        startsAt: new Date(booking.startsAt),
        pricePaise: booking.pricePaise,
        status: booking.status as any,
        cancelledBy: "customer",
      },
      now
    );

    if (!isEligible) {
      return NextResponse.json(
        { error: "This booking can no longer be cancelled (already passed or completed)." },
        { status: 400 }
      );
    }

    // 3. Calculate refund amount with 24-hour policy
    const refundPaise = calculateRefundAmount(
      {
        startsAt: new Date(booking.startsAt),
        pricePaise: booking.pricePaise,
        status: booking.status as any,
        cancelledBy: "customer",
      },
      now,
      { cancellationHours: 24 }
    );

    // 4. Update status to cancelled in database (releases the PostgreSQL exclusion constraint)
    const [updated] = await db
      .update(bookings)
      .set({
        status: "cancelled",
        cancelledBy: "customer",
        cancelReason: data.reason || "Cancelled by customer",
        updatedAt: new Date(),
      })
      .where(eq(bookings.id, booking.id))
      .returning();

    // Trigger transactional cancellation notice
    sendBookingCancellationEmail({
      customerEmail: session?.user?.email || "customer@slotly.app",
      customerName: session?.user?.name || "Customer",
      bookingCode: booking.code,
      vendorName: "Destination Venue",
      serviceName: "Appointment",
    }).catch((e) => console.warn("Cancellation email error:", e));

    return NextResponse.json({
      success: true,
      booking: updated,
      refundPaise,
      refundRupees: refundPaise / 100,
      message: "Reservation cancelled successfully. Slot has been freed.",
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.issues?.[0]?.message || err?.message || "Failed to cancel reservation" },
      { status: 400 }
    );
  }
}
