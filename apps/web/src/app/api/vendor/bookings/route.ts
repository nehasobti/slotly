import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { db, eq, desc, and } from "@slotly/db";
import { bookings, vendors, services, staff, users, members, organizations } from "@slotly/db/schema";
import { getOrCreateCurrentVendor } from "@/lib/vendor-helper";
import { z } from "zod";

async function resolveCurrentVendor(session: any) {
  let orgId = session?.session?.activeOrganizationId;

  if (!orgId && session?.user?.id) {
    const userMembership = await db
      .select()
      .from(members)
      .where(eq(members.userId, session.user.id))
      .limit(1);

    if (userMembership.length > 0) {
      orgId = userMembership[0].organizationId;
    }
  }

  if (!orgId) {
    // If user has role vendor or admin, fallback to first available org or create one
    const anyOrg = await db.select().from(organizations).limit(1);
    if (anyOrg.length > 0) {
      orgId = anyOrg[0].id;
    } else {
      orgId = `org_${session?.user?.id || Date.now()}`;
      await db
        .insert(organizations)
        .values({
          id: orgId,
          name: session?.user?.name || "My Business",
          slug: `biz-${Date.now()}`,
        })
        .onConflictDoNothing();
    }
  }

  return await getOrCreateCurrentVendor(orgId);
}

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const vendor = await resolveCurrentVendor(session);

    // Fetch live bookings for this vendor
    const vendorBookings = await db
      .select({
        id: bookings.id,
        code: bookings.code,
        startsAt: bookings.startsAt,
        endsAt: bookings.endsAt,
        status: bookings.status,
        paymentMode: bookings.paymentMode,
        pricePaise: bookings.pricePaise,
        commissionPaise: bookings.commissionPaise,
        vendorNetPaise: bookings.vendorNetPaise,
        createdAt: bookings.createdAt,
        customerName: users.name,
        customerEmail: users.email,
        serviceName: services.name,
        serviceDuration: services.durationMinutes,
        serviceBuffer: services.bufferMinutes,
        staffName: staff.name,
      })
      .from(bookings)
      .leftJoin(users, eq(bookings.customerId, users.id))
      .leftJoin(services, eq(bookings.serviceId, services.id))
      .leftJoin(staff, eq(bookings.staffId, staff.id))
      .where(eq(bookings.vendorId, vendor.id))
      .orderBy(desc(bookings.createdAt));

    // Calculate live analytics
    const totalBookings = vendorBookings.length;
    const confirmedCount = vendorBookings.filter((b) => b.status === "confirmed").length;
    const grossRevenuePaise = vendorBookings.reduce((sum, b) => sum + (b.pricePaise || 0), 0);
    const netRevenuePaise = vendorBookings.reduce((sum, b) => sum + (b.vendorNetPaise || 0), 0);

    return NextResponse.json({
      vendor: {
        id: vendor.id,
        name: vendor.name,
        slug: vendor.slug,
        ratingAvg: vendor.ratingAvg,
        ratingCount: vendor.ratingCount,
      },
      stats: {
        totalBookings,
        confirmedCount,
        grossRevenuePaise,
        netRevenuePaise,
      },
      bookings: vendorBookings,
    });
  } catch (err: any) {
    console.error("Vendor bookings fetch error:", err);
    return NextResponse.json(
      { error: err?.message || "Failed to load vendor bookings" },
      { status: 500 }
    );
  }
}

const walkInSchema = z.object({
  customerName: z.string().min(2, "Customer name is required"),
  customerPhone: z.string().min(10, "Valid phone number required"),
  customerEmail: z.string().email().optional(),
  serviceId: z.string().min(1, "Service selection required"),
  staffId: z.string().min(1, "Staff selection required"),
  startsAt: z.string().optional(),
  priceRupees: z.number().min(0),
});

export async function POST(request: Request) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const vendor = await resolveCurrentVendor(session);
    const json = await request.json();
    const data = walkInSchema.parse(json);

    // 1. Find or create customer
    const email = data.customerEmail || `walkin_${Date.now()}@guest.local`;
    let customerId: string;

    const existingUser = await db
      .select()
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    if (existingUser.length > 0) {
      customerId = existingUser[0].id;
    } else {
      const guestId = `usr_walkin_${Date.now()}`;
      const [newUser] = await db
        .insert(users)
        .values({
          id: guestId,
          name: data.customerName,
          email,
          role: "customer",
        })
        .returning();
      customerId = newUser.id;
    }

    // 2. Compute timing
    const startsAt = data.startsAt ? new Date(data.startsAt) : new Date();
    const endsAt = new Date(startsAt.getTime() + 45 * 60 * 1000);

    const pricePaise = Math.round(data.priceRupees * 100);
    const commissionPaise = Math.round(pricePaise * 0.1);
    const vendorNetPaise = pricePaise - commissionPaise;
    const randomCode = `SLOT-${Math.floor(10000 + Math.random() * 90000)}`;

    // 3. Insert walk-in booking (subject to Postgres exclusion constraint)
    const [newBooking] = await db
      .insert(bookings)
      .values({
        code: randomCode,
        vendorId: vendor.id,
        staffId: data.staffId,
        serviceId: data.serviceId,
        customerId,
        startsAt,
        endsAt,
        status: "confirmed",
        paymentMode: "at_venue",
        pricePaise,
        commissionPaise,
        vendorNetPaise,
        customerNote: "Walk-in Front Desk Booking",
      })
      .returning();

    return NextResponse.json({
      success: true,
      booking: newBooking,
      bookingCode: randomCode,
    });
  } catch (err: any) {
    console.error("Walk-in booking error:", err);
    return NextResponse.json(
      { error: err?.issues?.[0]?.message || err?.message || "Failed to create walk-in reservation" },
      { status: 400 }
    );
  }
}
