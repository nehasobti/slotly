import { NextResponse } from "next/server";
import { db, eq, and, sql } from "@slotly/db";
import { bookings, vendors, services, staff, users } from "@slotly/db/schema";
import { z } from "zod";
import { sendBookingConfirmationEmail } from "@/lib/email";
import { VENDOR_CATALOG } from "@/lib/catalog";

const rescheduleSchema = z.object({
  code: z.string().min(1, "Booking code is required"),
  newDate: z.string().min(8, "New date is required"), // "2026-10-05"
  newTimeSlot: z.string().min(3, "New time slot is required"), // "02:00 PM"
});

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const json = await request.json();
    const data = rescheduleSchema.parse(json);

    // 1. Fetch current booking
    const result = await db
      .select({
        id: bookings.id,
        code: bookings.code,
        status: bookings.status,
        vendorId: bookings.vendorId,
        staffId: bookings.staffId,
        serviceId: bookings.serviceId,
        pricePaise: bookings.pricePaise,
        paymentMode: bookings.paymentMode,
        startsAt: bookings.startsAt,
        endsAt: bookings.endsAt,
        vendorName: vendors.name,
        vendorSlug: vendors.slug,
        vendorAddress: vendors.address,
        serviceName: services.name,
        staffName: staff.name,
        customerName: users.name,
        customerEmail: users.email,
      })
      .from(bookings)
      .leftJoin(vendors, eq(bookings.vendorId, vendors.id))
      .leftJoin(services, eq(bookings.serviceId, services.id))
      .leftJoin(staff, eq(bookings.staffId, staff.id))
      .leftJoin(users, eq(bookings.customerId, users.id))
      .where(eq(bookings.code, data.code))
      .limit(1);

    if (result.length === 0) {
      return NextResponse.json({ error: "Booking reference not found" }, { status: 404 });
    }

    const currentBooking = result[0];

    if (currentBooking.status === "cancelled") {
      return NextResponse.json(
        { error: "Cannot reschedule a cancelled reservation. Please make a new booking." },
        { status: 400 }
      );
    }

    // 2. Parse new date & time slot
    // e.g. "02:30 PM" -> 14, 30
    let hours = 10;
    let minutes = 0;
    const timeMatch = data.newTimeSlot.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)?$/i);
    if (timeMatch) {
      hours = parseInt(timeMatch[1], 10);
      minutes = parseInt(timeMatch[2], 10);
      const meridiem = timeMatch[3]?.toUpperCase();
      if (meridiem === "PM" && hours < 12) hours += 12;
      if (meridiem === "AM" && hours === 12) hours = 0;
    }

    const [yearStr, monthStr, dayStr] = data.newDate.split("-");
    const newStartsAt = new Date(
      parseInt(yearStr, 10),
      parseInt(monthStr, 10) - 1,
      parseInt(dayStr, 10),
      hours,
      minutes,
      0
    );

    // Calculate duration based on original booking or default 45 mins
    const originalDurationMs =
      currentBooking.endsAt && currentBooking.startsAt
        ? new Date(currentBooking.endsAt).getTime() - new Date(currentBooking.startsAt).getTime()
        : 45 * 60 * 1000;
    const newEndsAt = new Date(newStartsAt.getTime() + Math.max(originalDurationMs, 30 * 60 * 1000));

    // 3. Update database record with new time range
    const [updated] = await db
      .update(bookings)
      .set({
        startsAt: newStartsAt,
        endsAt: newEndsAt,
        updatedAt: new Date(),
      })
      .where(eq(bookings.id, currentBooking.id))
      .returning();

    // 4. Trigger transactional reschedule confirmation email
    const vendorName =
      currentBooking.vendorName ||
      (currentBooking.vendorSlug && VENDOR_CATALOG[currentBooking.vendorSlug]?.name) ||
      "Slotly Partner Venue";
    const vendorAddress =
      currentBooking.vendorAddress ||
      (currentBooking.vendorSlug && VENDOR_CATALOG[currentBooking.vendorSlug]?.area) ||
      "Bangalore";

    sendBookingConfirmationEmail({
      customerEmail: currentBooking.customerEmail || "customer@slotly.app",
      customerName: currentBooking.customerName || "Customer",
      bookingCode: currentBooking.code,
      vendorName,
      vendorAddress,
      serviceName: currentBooking.serviceName || "Rescheduled Appointment",
      staffName: currentBooking.staffName || "Assigned Specialist",
      startsAt: newStartsAt,
      priceRupees: Math.round(currentBooking.pricePaise / 100),
      paymentMode: currentBooking.paymentMode,
    }).catch((e) => console.warn("Reschedule email notification error:", e));

    return NextResponse.json({
      success: true,
      message: "Appointment successfully rescheduled.",
      booking: updated,
      newStartsAt: newStartsAt.toISOString(),
      newEndsAt: newEndsAt.toISOString(),
    });
  } catch (err: any) {
    console.error("Reschedule route error:", err);
    return NextResponse.json(
      { error: err?.issues?.[0]?.message || err?.message || "Failed to reschedule booking" },
      { status: 400 }
    );
  }
}
