import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { db, eq } from "@slotly/db";
import { bookings, vendors, services, staff, users } from "@slotly/db/schema";
import { z } from "zod";
import { sendBookingConfirmationEmail } from "@/lib/email";

export const dynamic = "force-dynamic";

const bookingRequestSchema = z.object({
  vendorSlug: z.string(),
  serviceName: z.string(),
  staffName: z.string().default("Verified Specialist"),
  priceRupees: z.number().min(0),
  paymentMode: z.enum(["online", "at_venue"]).default("online"),
  customerName: z.string().optional(),
  customerEmail: z.string().email().optional(),
  date: z.string().optional(),
  timeSlot: z.string().optional(),
});

export async function POST(request: Request) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    const json = await request.json();
    const data = bookingRequestSchema.parse(json);

    // 1. Resolve or create customer
    let customerId = session?.user?.id;
    if (!customerId) {
      const email = data.customerEmail || `guest_${Date.now()}@slotly.app`;
      const name = data.customerName || "Verified Guest";
      const existingUser = await db
        .select()
        .from(users)
        .where(eq(users.email, email))
        .limit(1);

      if (existingUser.length > 0) {
        customerId = existingUser[0].id;
      } else {
        const [newUser] = await db
          .insert(users)
          .values({
            id: `usr_${Date.now()}`,
            name,
            email,
          })
          .returning();
        customerId = newUser.id;
      }
    }

    // 2. Resolve vendor
    let vendor = await db
      .select()
      .from(vendors)
      .where(eq(vendors.slug, data.vendorSlug))
      .limit(1);

    let vendorId: string;
    if (vendor.length > 0) {
      vendorId = vendor[0].id;
    } else {
      const [newV] = await db
        .insert(vendors)
        .values({
          slug: data.vendorSlug,
          name: data.vendorSlug.replace(/-/g, " ").toUpperCase(),
          phone: "+91 98765 43210",
          address: "Central Avenue",
          city: "Bangalore",
        })
        .returning();
      vendorId = newV.id;
    }

    // 3. Resolve service
    let serviceRecord = await db
      .select()
      .from(services)
      .where(eq(services.vendorId, vendorId))
      .limit(1);

    let serviceId: string;
    if (serviceRecord.length > 0) {
      serviceId = serviceRecord[0].id;
    } else {
      const [newS] = await db
        .insert(services)
        .values({
          vendorId,
          name: data.serviceName,
          durationMinutes: 45,
          pricePaise: Math.round(data.priceRupees * 100),
        })
        .returning();
      serviceId = newS.id;
    }

    // 4. Resolve staff
    let staffRecord = await db
      .select()
      .from(staff)
      .where(eq(staff.vendorId, vendorId))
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

    // 5. Generate Reference Code
    const code = `SLOT-${Math.floor(10000 + Math.random() * 90000)}`;
    const pricePaise = Math.round(data.priceRupees * 100);
    const commissionPaise = Math.round(pricePaise * 0.1);
    const vendorNetPaise = pricePaise - commissionPaise;

    const startsAt = new Date();
    const endsAt = new Date(startsAt.getTime() + 45 * 60 * 1000);

    const [newBooking] = await db
      .insert(bookings)
      .values({
        code,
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
      })
      .returning();

    // Trigger confirmation email
    sendBookingConfirmationEmail({
      customerEmail: data.customerEmail || session?.user?.email || "customer@slotly.app",
      customerName: data.customerName || session?.user?.name || "Customer",
      bookingCode: code,
      vendorName: data.vendorSlug,
      vendorAddress: "Bangalore",
      serviceName: data.serviceName,
      staffName: data.staffName,
      startsAt,
      priceRupees: data.priceRupees,
      paymentMode: data.paymentMode,
    }).catch(() => {});

    return NextResponse.json({
      booking: {
        id: newBooking.id,
        code: newBooking.code,
        status: newBooking.status,
        startsAt: newBooking.startsAt,
        endsAt: newBooking.endsAt,
        pricePaise: newBooking.pricePaise,
        paymentMode: newBooking.paymentMode,
        passUrl: `/booking/${newBooking.code}`,
      },
    }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.issues?.[0]?.message || err?.message || "Failed to create booking" },
      { status: 400 }
    );
  }
}
