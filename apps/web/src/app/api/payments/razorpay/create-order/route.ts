import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { db, eq } from "@slotly/db";
import { bookings, payments } from "@slotly/db/schema";
import { z } from "zod";

const createOrderSchema = z.object({
  bookingCode: z.string().min(1),
});

export async function POST(request: Request) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    const json = await request.json();
    const data = createOrderSchema.parse(json);

    // 1. Fetch booking record
    const existing = await db
      .select()
      .from(bookings)
      .where(eq(bookings.code, data.bookingCode))
      .limit(1);

    if (existing.length === 0) {
      return NextResponse.json({ error: "Reservation not found" }, { status: 404 });
    }

    const booking = existing[0];
    const amountPaise = booking.pricePaise;

    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;

    // 2. Check if real Razorpay keys are configured
    if (keyId && keySecret) {
      try {
        const credentials = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
        const rzpRes = await fetch("https://api.razorpay.com/v1/orders", {
          method: "POST",
          headers: {
            Authorization: `Basic ${credentials}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            amount: amountPaise,
            currency: "INR",
            receipt: booking.code,
            notes: {
              bookingCode: booking.code,
              bookingId: booking.id,
            },
          }),
        });

        if (!rzpRes.ok) {
          const errData = await rzpRes.json();
          console.error("Razorpay order API error:", errData);
          throw new Error(errData?.error?.description || "Razorpay order creation failed");
        }

        const rzpOrder = await rzpRes.json();

        // Record payment row
        await db.insert(payments).values({
          bookingId: booking.id,
          provider: "razorpay",
          providerOrderId: rzpOrder.id,
          amountPaise,
          status: "created",
          raw: rzpOrder,
        });

        return NextResponse.json({
          keyId,
          orderId: rzpOrder.id,
          amountPaise,
          currency: "INR",
          bookingCode: booking.code,
          isSimulated: false,
        });
      } catch (err: any) {
        console.warn("Falling back to simulated payment due to Razorpay error:", err.message);
      }
    }

    // 3. Fallback Simulator (if keys not set or network issue)
    const simulatedOrderId = `order_sim_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;

    await db.insert(payments).values({
      bookingId: booking.id,
      provider: "razorpay",
      providerOrderId: simulatedOrderId,
      amountPaise,
      status: "created",
      raw: { simulated: true },
    });

    return NextResponse.json({
      keyId: keyId || "rzp_test_simulated",
      orderId: simulatedOrderId,
      amountPaise,
      currency: "INR",
      bookingCode: booking.code,
      isSimulated: true,
    });
  } catch (err: any) {
    console.error("Payment order creation failed:", err);
    return NextResponse.json(
      { error: err?.message || "Failed to initiate payment" },
      { status: 500 }
    );
  }
}
