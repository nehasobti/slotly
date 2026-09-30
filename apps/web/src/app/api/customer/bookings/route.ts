import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { db, eq, desc } from "@slotly/db";
import { bookings, vendors, services, staff, reviews } from "@slotly/db/schema";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const customerId = session.user.id;

  // Fetch bookings for this customer with review state
  const userBookings = await db
    .select({
      id: bookings.id,
      code: bookings.code,
      startsAt: bookings.startsAt,
      endsAt: bookings.endsAt,
      status: bookings.status,
      paymentMode: bookings.paymentMode,
      pricePaise: bookings.pricePaise,
      createdAt: bookings.createdAt,
      vendorName: vendors.name,
      vendorSlug: vendors.slug,
      vendorAddress: vendors.address,
      vendorCity: vendors.city,
      serviceName: services.name,
      staffName: staff.name,
      reviewId: reviews.id,
      reviewRating: reviews.rating,
      reviewComment: reviews.comment,
    })
    .from(bookings)
    .leftJoin(vendors, eq(bookings.vendorId, vendors.id))
    .leftJoin(services, eq(bookings.serviceId, services.id))
    .leftJoin(staff, eq(bookings.staffId, staff.id))
    .leftJoin(reviews, eq(bookings.id, reviews.bookingId))
    .where(eq(bookings.customerId, customerId))
    .orderBy(desc(bookings.createdAt));

  return NextResponse.json({ bookings: userBookings });
}
