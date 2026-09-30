import { NextResponse } from "next/server";
import { db, eq } from "@slotly/db";
import { bookings, vendors, services, staff, users, reviews } from "@slotly/db/schema";
import { VENDOR_CATALOG } from "@/lib/catalog";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ code: string }> }
) {
  try {
    const resolvedParams = await params;
    const code = resolvedParams.code;

    if (!code) {
      return NextResponse.json({ error: "Booking code required" }, { status: 400 });
    }

    // 1. Fetch booking record
    const result = await db
      .select({
        id: bookings.id,
        code: bookings.code,
        startsAt: bookings.startsAt,
        endsAt: bookings.endsAt,
        status: bookings.status,
        paymentMode: bookings.paymentMode,
        pricePaise: bookings.pricePaise,
        createdAt: bookings.createdAt,
        vendorId: bookings.vendorId,
        vendorName: vendors.name,
        vendorSlug: vendors.slug,
        vendorAddress: vendors.address,
        vendorCity: vendors.city,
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
      .where(eq(bookings.code, code))
      .limit(1);

    if (result.length === 0) {
      return NextResponse.json({ error: "Booking not found" }, { status: 404 });
    }

    const booking = result[0];

    // Check if vendorSlug matches catalog to enrich display
    const catalogItem = booking.vendorSlug ? VENDOR_CATALOG[booking.vendorSlug] : null;

    // 2. Fetch existing review if any
    const existingReview = await db
      .select({
        id: reviews.id,
        rating: reviews.rating,
        comment: reviews.comment,
        createdAt: reviews.createdAt,
      })
      .from(reviews)
      .where(eq(reviews.bookingId, booking.id))
      .limit(1);

    return NextResponse.json({
      booking: {
        ...booking,
        vendorName: booking.vendorName || catalogItem?.name || "Aura Luxury Hair Lounge & Spa",
        vendorAddress:
          booking.vendorAddress ||
          (catalogItem ? `${catalogItem.area}, ${catalogItem.city}` : "Bangalore"),
        serviceName: booking.serviceName || catalogItem?.services[0]?.name || "General Appointment",
        staffName: booking.staffName || catalogItem?.staff[0]?.name || "Assigned Specialist",
      },
      review: existingReview[0] || null,
    });
  } catch (err: any) {
    console.error("Failed to fetch booking details:", err);
    return NextResponse.json(
      { error: err?.message || "Failed to load booking pass" },
      { status: 500 }
    );
  }
}
