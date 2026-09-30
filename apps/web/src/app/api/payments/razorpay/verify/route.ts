import { NextResponse } from "next/server";
import { db, eq } from "@slotly/db";
import { bookings, payments } from "@slotly/db/schema";
import crypto from "crypto";
import { z } from "zod";

const verifyPaymentSchema = z.object({
  bookingCode: z.string().min(1),
  razorpay_order_id: z.string().min(1),
  razorpay_payment_id: z.string().min(1),
  razorpay_signature: z.string().optional(),
});

export async function POST(request: Request) {
  try {
    const json = await request.json();
    const data = verifyPaymentSchema.parse(json);

    const keySecret = process.env.RAZORPAY_KEY_SECRET;

    // 1. If real secret exists and not simulated, verify HMAC-SHA256 signature
    const isSimulated = data.razorpay_order_id.startsWith("order_sim_");
    if (!isSimulated && keySecret && data.razorpay_signature) {
      const generatedSignature = crypto
        .createHmac("sha256", keySecret)
        .update(`${data.razorpay_order_id}|${data.razorpay_payment_id}`)
        .digest("hex");

      if (generatedSignature !== data.razorpay_signature) {
        return NextResponse.json(
          { error: "Payment signature verification failed" },
          { status: 400 }
        );
      }
    }

    // 2. Fetch booking
    const existing = await db
      .select()
      .from(bookings)
      .where(eq(bookings.code, data.bookingCode))
      .limit(1);

    if (existing.length === 0) {
      return NextResponse.json({ error: "Booking record not found" }, { status: 404 });
    }

    const booking = existing[0];

    // 3. Update payment record
    await db
      .update(payments)
      .set({
        providerPaymentId: data.razorpay_payment_id,
        status: "captured",
      })
      .where(eq(payments.providerOrderId, data.razorpay_order_id));

    // 4. Confirm booking status
    await db
      .update(bookings)
      .set({
        status: "confirmed",
        paymentMode: "online",
        updatedAt: new Date(),
      })
      .where(eq(bookings.id, booking.id));

    return NextResponse.json({
      success: true,
      bookingCode: booking.code,
      paymentId: data.razorpay_payment_id,
    });
  } catch (err: any) {
    console.error("Payment verification failed:", err);
    return NextResponse.json(
      { error: err?.message || "Failed to verify payment" },
      { status: 400 }
    );
  }
}
