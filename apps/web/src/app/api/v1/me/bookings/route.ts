import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { db, eq, desc } from "@slotly/db";
import { bookings, vendors, services, staff } from "@slotly/db/schema";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const filter = searchParams.get("status"); // "upcoming" | "past"

    let query = db
      .select({
        id: bookings.id,
        code: bookings.code,
        startsAt: bookings.startsAt,
        endsAt: bookings.endsAt,
        status: bookings.status,
        pricePaise: bookings.pricePaise,
        paymentMode: bookings.paymentMode,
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
      .where(eq(bookings.customerId, session.user.id))
      .orderBy(desc(bookings.startsAt));

    const list = await query;

    return NextResponse.json({
      bookings: list,
      count: list.length,
    });
  } catch (err: any) {
    return NextResponse.json({ error: "Failed to fetch bookings" }, { status: 500 });
  }
}
