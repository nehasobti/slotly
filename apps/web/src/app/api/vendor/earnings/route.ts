import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { db, eq, desc } from "@slotly/db";
import { bookings, services, staff, members, organizations } from "@slotly/db/schema";
import { getOrCreateCurrentVendor } from "@/lib/vendor-helper";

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

    // Fetch confirmed & completed bookings for financial accounting
    const vendorBookings = await db
      .select({
        id: bookings.id,
        code: bookings.code,
        startsAt: bookings.startsAt,
        status: bookings.status,
        paymentMode: bookings.paymentMode,
        pricePaise: bookings.pricePaise,
        commissionPaise: bookings.commissionPaise,
        vendorNetPaise: bookings.vendorNetPaise,
        createdAt: bookings.createdAt,
        serviceName: services.name,
        staffName: staff.name,
      })
      .from(bookings)
      .leftJoin(services, eq(bookings.serviceId, services.id))
      .leftJoin(staff, eq(bookings.staffId, staff.id))
      .where(eq(bookings.vendorId, vendor.id))
      .orderBy(desc(bookings.createdAt));

    // Financial KPIs calculation
    const confirmedBookings = vendorBookings.filter((b) => b.status === "confirmed" || b.status === "completed");
    const grossTotalPaise = confirmedBookings.reduce((sum, b) => sum + (b.pricePaise || 0), 0);
    const commissionTotalPaise = confirmedBookings.reduce((sum, b) => sum + (b.commissionPaise || 0), 0);
    const netPayoutPaise = confirmedBookings.reduce((sum, b) => sum + (b.vendorNetPaise || 0), 0);

    // Format transaction ledger rows
    const ledger = vendorBookings.map((b) => {
      const dateFormatted = b.createdAt ? new Date(b.createdAt).toLocaleDateString("en-IN", {
        year: "numeric",
        month: "short",
        day: "numeric",
      }) : "Recently";

      return {
        id: b.id,
        referenceCode: b.code,
        date: dateFormatted,
        service: b.serviceName || "Service Booking",
        specialist: b.staffName || "Staff Specialist",
        paymentMode: b.paymentMode === "online" ? "Razorpay Online" : "Pay at Venue",
        grossRupees: b.pricePaise / 100,
        commissionRupees: b.commissionPaise / 100,
        netRupees: b.vendorNetPaise / 100,
        status: b.status === "confirmed" ? "Settled" : b.status === "cancelled" ? "Cancelled" : "Processing",
      };
    });

    return NextResponse.json({
      vendor: {
        id: vendor.id,
        name: vendor.name,
        commissionPct: vendor.commissionPct || "10.00",
      },
      kpis: {
        grossTotalPaise,
        commissionTotalPaise,
        netPayoutPaise,
        confirmedCount: confirmedBookings.length,
      },
      ledger,
    });
  } catch (err: any) {
    console.error("Vendor earnings error:", err);
    return NextResponse.json(
      { error: err?.message || "Failed to load earnings ledger" },
      { status: 500 }
    );
  }
}
