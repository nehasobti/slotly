import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { db, eq, and } from "@slotly/db";
import { bookings, vendors, services, staff, users, organizations } from "@slotly/db/schema";
import { VENDOR_CATALOG } from "@/lib/catalog";
import { sendBookingConfirmationEmail } from "@/lib/email";
import { z } from "zod";

const createBookingSchema = z.object({
  vendorSlug: z.string(),
  serviceName: z.string(),
  staffName: z.string(),
  date: z.string(), // "2026-10-01"
  timeSlot: z.string(), // "10:00 AM"
  priceRupees: z.number().min(0),
  paymentMode: z.enum(["online", "at_venue"]).default("at_venue"),
  customerName: z.string().min(2),
  customerEmail: z.string().email(),
  customerPhone: z.string().min(10),
  customerNote: z.string().optional(),
});

export async function POST(request: Request) {
  try {
    const json = await request.json();
    const data = createBookingSchema.parse(json);

    // 1. Check if user is logged in
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    let customerId = session?.user?.id;

    // If not logged in, find or create customer record
    if (!customerId) {
      const existingUser = await db
        .select()
        .from(users)
        .where(eq(users.email, data.customerEmail))
        .limit(1);

      if (existingUser.length > 0) {
        customerId = existingUser[0].id;
      } else {
        const guestId = `usr_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
        const [newUser] = await db
          .insert(users)
          .values({
            id: guestId,
            name: data.customerName,
            email: data.customerEmail,
            role: "customer",
          })
          .returning();
        customerId = newUser.id;
      }
    }

    // 2. Resolve vendor by slug or auto-provision from catalog
    let vendorRecord = await db
      .select()
      .from(vendors)
      .where(eq(vendors.slug, data.vendorSlug))
      .limit(1);

    let vendorId: string;

    if (vendorRecord.length > 0) {
      vendorId = vendorRecord[0].id;
    } else {
      const catalogItem = VENDOR_CATALOG[data.vendorSlug];
      const orgId = `org_${data.vendorSlug.replace(/[^a-z0-9_-]/g, "_")}`;

      // Ensure organization exists
      const existingOrg = await db
        .select()
        .from(organizations)
        .where(eq(organizations.slug, data.vendorSlug))
        .limit(1);

      let finalOrgId = orgId;
      if (existingOrg.length > 0) {
        finalOrgId = existingOrg[0].id;
      } else {
        await db
          .insert(organizations)
          .values({
            id: orgId,
            name: catalogItem?.name || data.vendorSlug,
            slug: data.vendorSlug,
          })
          .onConflictDoNothing();
      }

      // Create vendor profile
      const [newVendor] = await db
        .insert(vendors)
        .values({
          organizationId: finalOrgId,
          slug: data.vendorSlug,
          name: catalogItem?.name || data.vendorSlug,
          phone: "+91 98765 43210",
          address: catalogItem?.area || "Indiranagar 100ft Road",
          city: catalogItem?.city || "Bangalore",
          lat: 12.9716,
          lng: 77.5946,
          status: "approved",
          ratingAvg: catalogItem?.rating ? catalogItem.rating.toString() : "4.95",
          ratingCount: catalogItem?.reviews || 10,
        })
        .returning();

      vendorId = newVendor.id;
    }

    // 3. Resolve service
    let serviceRecord = await db
      .select()
      .from(services)
      .where(and(eq(services.vendorId, vendorId), eq(services.name, data.serviceName)))
      .limit(1);

    let serviceId: string;
    if (serviceRecord.length > 0) {
      serviceId = serviceRecord[0].id;
    } else {
      const [newSvc] = await db
        .insert(services)
        .values({
          vendorId,
          name: data.serviceName,
          description: `${data.serviceName} at ${data.vendorSlug}`,
          durationMinutes: 45,
          bufferMinutes: 15,
          pricePaise: Math.round(data.priceRupees * 100),
          isActive: true,
        })
        .returning();
      serviceId = newSvc.id;
    }

    // 4. Resolve staff specialist
    let staffRecord = await db
      .select()
      .from(staff)
      .where(and(eq(staff.vendorId, vendorId), eq(staff.name, data.staffName)))
      .limit(1);

    let staffId: string;
    if (staffRecord.length > 0) {
      staffId = staffRecord[0].id;
    } else {
      const [newSt] = await db
        .insert(staff)
        .values({
          vendorId,
          name: data.staffName,
          isActive: true,
        })
        .returning();
      staffId = newSt.id;
    }

    // 5. Generate reference code
    const randomCode = `SLOT-${Math.floor(10000 + Math.random() * 90000)}`;

    const pricePaise = Math.round(data.priceRupees * 100);
    const commissionPaise = Math.round(pricePaise * 0.1); // 10% platform fee
    const vendorNetPaise = pricePaise - commissionPaise;

    // Approximate timestamps
    const startsAt = new Date();
    const endsAt = new Date(startsAt.getTime() + 45 * 60 * 1000);

    const [newBooking] = await db
      .insert(bookings)
      .values({
        code: randomCode,
        vendorId,
        staffId,
        serviceId,
        customerId,
        startsAt,
        endsAt,
        status: "confirmed",
        paymentMode: data.paymentMode,
        pricePaise,
        commissionPaise,
        vendorNetPaise,
        customerNote: data.customerNote || null,
      })
      .returning();

    // Trigger transactional confirmation pass email
    sendBookingConfirmationEmail({
      customerEmail: data.customerEmail,
      customerName: data.customerName,
      bookingCode: randomCode,
      vendorName: vendorRecord[0]?.name || VENDOR_CATALOG[data.vendorSlug]?.name || data.vendorSlug,
      vendorAddress: vendorRecord[0]?.address || VENDOR_CATALOG[data.vendorSlug]?.area || "Bangalore",
      serviceName: data.serviceName,
      staffName: data.staffName,
      startsAt,
      priceRupees: data.priceRupees,
      paymentMode: data.paymentMode,
    }).catch((e) => console.warn("Background confirmation email failed:", e));

    return NextResponse.json({
      success: true,
      booking: newBooking,
      bookingCode: randomCode,
    });
  } catch (err: any) {
    console.error("Booking creation error:", err);
    return NextResponse.json(
      { error: err?.issues?.[0]?.message || err?.message || "Failed to create reservation" },
      { status: 400 }
    );
  }
}
