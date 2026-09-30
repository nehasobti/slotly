import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { db, eq, desc } from "@slotly/db";
import { vendors, services, staff, bookings } from "@slotly/db/schema";
import { z } from "zod";

export async function GET() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const allVendors = await db
    .select()
    .from(vendors)
    .orderBy(desc(vendors.createdAt));

  // Also fetch system-wide bookings count
  const allBookings = await db
    .select({
      id: bookings.id,
      code: bookings.code,
      status: bookings.status,
      pricePaise: bookings.pricePaise,
      commissionPaise: bookings.commissionPaise,
      createdAt: bookings.createdAt,
    })
    .from(bookings)
    .orderBy(desc(bookings.createdAt))
    .limit(20);

  return NextResponse.json({
    vendors: allVendors,
    recentBookings: allBookings,
  });
}

const updateVendorSchema = z.object({
  vendorId: z.string().uuid(),
  status: z.enum(["pending", "approved", "rejected", "suspended"]).optional(),
  commissionPct: z.string().optional(),
});

export async function PATCH(request: Request) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const json = await request.json();
    const data = updateVendorSchema.parse(json);

    const updateFields: any = { updatedAt: new Date() };
    if (data.status) updateFields.status = data.status;
    if (data.commissionPct) updateFields.commissionPct = data.commissionPct;

    const [updated] = await db
      .update(vendors)
      .set(updateFields)
      .where(eq(vendors.id, data.vendorId))
      .returning();

    return NextResponse.json({ success: true, vendor: updated });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.issues?.[0]?.message || err?.message || "Invalid update payload" },
      { status: 400 }
    );
  }
}
