import { NextResponse } from "next/server";
import { db, eq } from "@slotly/db";
import { webhookEvents, payments, bookings } from "@slotly/db/schema";
import crypto from "crypto";

export async function POST(request: Request) {
  try {
    const rawBody = await request.text();
    const webhookSignature = request.headers.get("x-razorpay-signature");
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;

    // Verify webhook signature if secret configured
    if (webhookSecret && webhookSignature) {
      const expectedSignature = crypto
        .createHmac("sha256", webhookSecret)
        .update(rawBody)
        .digest("hex");

      if (expectedSignature !== webhookSignature) {
        return NextResponse.json({ error: "Invalid webhook signature" }, { status: 400 });
      }
    }

    const event = JSON.parse(rawBody);
    const eventId = event.event_id || event.id || `evt_${Date.now()}`;
    const eventType = event.event;

    // Idempotent check
    const existing = await db
      .select()
      .from(webhookEvents)
      .where(eq(webhookEvents.eventId, eventId))
      .limit(1);

    if (existing.length > 0) {
      return NextResponse.json({ received: true, message: "Already processed" });
    }

    // Process event
    if (eventType === "payment.captured") {
      const paymentEntity = event.payload?.payment?.entity;
      const orderId = paymentEntity?.order_id;
      const paymentId = paymentEntity?.id;

      if (orderId) {
        await db
          .update(payments)
          .set({
            status: "captured",
            providerPaymentId: paymentId,
            raw: event,
          })
          .where(eq(payments.providerOrderId, orderId));

        // Find booking linked to this payment
        const paymentRecord = await db
          .select()
          .from(payments)
          .where(eq(payments.providerOrderId, orderId))
          .limit(1);

        if (paymentRecord.length > 0) {
          await db
            .update(bookings)
            .set({ status: "confirmed", paymentMode: "online" })
            .where(eq(bookings.id, paymentRecord[0].bookingId));
        }
      }
    }

    // Record webhook event in audit table
    await db.insert(webhookEvents).values({
      provider: "razorpay",
      eventId,
      type: eventType || "unknown",
      payload: event,
    });

    return NextResponse.json({ received: true });
  } catch (err: any) {
    console.error("Razorpay webhook error:", err);
    return NextResponse.json({ error: err?.message || "Webhook handling failed" }, { status: 400 });
  }
}
