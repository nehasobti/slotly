import { NextResponse } from "next/server";
import { db, eq } from "@slotly/db";
import { bookings, vendors, services, staff } from "@slotly/db/schema";
import { VENDOR_CATALOG } from "@/lib/catalog";

function formatIcsDate(date: Date): string {
  return date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
}

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const code = searchParams.get("code");

    if (!code) {
      return new Response("Booking code required", { status: 400 });
    }

    const result = await db
      .select({
        code: bookings.code,
        startsAt: bookings.startsAt,
        endsAt: bookings.endsAt,
        vendorName: vendors.name,
        vendorSlug: vendors.slug,
        vendorAddress: vendors.address,
        serviceName: services.name,
        staffName: staff.name,
      })
      .from(bookings)
      .leftJoin(vendors, eq(bookings.vendorId, vendors.id))
      .leftJoin(services, eq(bookings.serviceId, services.id))
      .leftJoin(staff, eq(bookings.staffId, staff.id))
      .where(eq(bookings.code, code))
      .limit(1);

    if (result.length === 0) {
      return new Response("Booking not found", { status: 404 });
    }

    const b = result[0];
    const catalogItem = b.vendorSlug ? VENDOR_CATALOG[b.vendorSlug] : null;

    const vendorName = b.vendorName || catalogItem?.name || "Slotly Venue";
    const address = b.vendorAddress || catalogItem?.area || "Bangalore, India";
    const service = b.serviceName || "Appointment";
    const specialist = b.staffName || "Specialist";

    const dtStart = b.startsAt ? new Date(b.startsAt) : new Date();
    const dtEnd = b.endsAt ? new Date(b.endsAt) : new Date(dtStart.getTime() + 45 * 60 * 1000);

    const icsString = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Slotly//Reservation Pass//EN",
      "CALSCALE:GREGORIAN",
      "METHOD:PUBLISH",
      "BEGIN:VEVENT",
      `UID:${b.code}@slotly.app`,
      `DTSTAMP:${formatIcsDate(new Date())}`,
      `DTSTART:${formatIcsDate(dtStart)}`,
      `DTEND:${formatIcsDate(dtEnd)}`,
      `SUMMARY:${service} at ${vendorName}`,
      `DESCRIPTION:Reservation Reference: ${b.code}\\nSpecialist: ${specialist}\\nZero double-booking lock confirmed by Slotly.`,
      `LOCATION:${address}`,
      "STATUS:CONFIRMED",
      "END:VEVENT",
      "END:VCALENDAR",
    ].join("\r\n");

    return new Response(icsString, {
      headers: {
        "Content-Type": "text/calendar; charset=utf-8",
        "Content-Disposition": `attachment; filename="${b.code}.ics"`,
      },
    });
  } catch (err: any) {
    console.error("ICS generation error:", err);
    return new Response("Failed to generate calendar file", { status: 500 });
  }
}
