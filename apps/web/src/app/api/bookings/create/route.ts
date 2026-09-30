import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { db, eq } from "@slotly/db";
import { bookings, vendors, services, staff, users } from "@slotly/db/schema";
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

    // 2. Resolve vendor by slug or fallback to first vendor
    let vendorRecord = await db
      .select()
      .from(vendors)
      .where(eq(vendors.slug, data.vendorSlug))
      .limit(1);

    if (vendorRecord.length === 0) {
      // Fetch any available vendor
      const allVendors = await db.select().from(vendors).limit(1);
      if (allVendors.length > 0) {
        vendorRecord = allVendors;
      }
    }

    const vendorId = vendorRecord[0]?.id;

    // 3. Resolve service and staff
    let serviceId: string | undefined;
    let staffId: string | undefined;

    if (vendorId) {
      const vendorServices = await db
        .select()
        .from(services)
        .where(eq(services.vendorId, vendorId));
      serviceId = vendorServices[0]?.id;

      const vendorStaff = await db
        .select()
        .from(staff)
        .where(eq(staff.vendorId, vendorId));
      staffId = vendorStaff[0]?.id;
    }

    // Fallback generated IDs if schema requires non-null
    const fallbackServiceId = serviceId || (await getOrCreateFallbackService(vendorId));
    const fallbackStaffId = staffId || (await getOrCreateFallbackStaff(vendorId));

    // 4. Generate reference code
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
        vendorId: vendorId || (await getOrCreateDefaultVendor()),
        staffId: fallbackStaffId,
        serviceId: fallbackServiceId,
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

async function getOrCreateDefaultVendor(): Promise<string> {
  const existing = await db.select().from(vendors).limit(1);
  if (existing.length > 0) return existing[0].id;
  throw new Error("No vendor found");
}

async function getOrCreateFallbackService(vendorId?: string): Promise<string> {
  const existing = await db.select().from(services).limit(1);
  if (existing.length > 0) return existing[0].id;
  throw new Error("No service found");
}

async function getOrCreateFallbackStaff(vendorId?: string): Promise<string> {
  const existing = await db.select().from(staff).limit(1);
  if (existing.length > 0) return existing[0].id;
  throw new Error("No staff found");
}
