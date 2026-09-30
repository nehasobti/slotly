import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { db, eq } from "@slotly/db";
import { vendors, members, organizations } from "@slotly/db/schema";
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

    return NextResponse.json({
      vendor: {
        id: vendor.id,
        name: vendor.name,
        slug: vendor.slug,
        description: vendor.description || "",
        phone: vendor.phone,
        address: vendor.address,
        city: vendor.city,
        timezone: vendor.timezone,
        settings: vendor.settings,
      },
    });
  } catch (err: any) {
    console.error("Vendor settings fetch error:", err);
    return NextResponse.json(
      { error: err?.message || "Failed to load settings" },
      { status: 500 }
    );
  }
}

const updateSettingsSchema = z.object({
  name: z.string().min(2),
  description: z.string().optional(),
  phone: z.string().min(10),
  address: z.string().min(3),
  city: z.string().min(2),
  bookingWindowDays: z.number().int().min(1).max(365),
  minNoticeMinutes: z.number().int().min(0).max(1440),
  slotIntervalMinutes: z.number().int().min(5).max(180),
  cancellationHours: z.number().int().min(0).max(168),
  allowPayAtVenue: z.boolean(),
});

export async function PATCH(request: Request) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const vendor = await resolveCurrentVendor(session);
    const json = await request.json();
    const data = updateSettingsSchema.parse(json);

    const [updated] = await db
      .update(vendors)
      .set({
        name: data.name,
        description: data.description || null,
        phone: data.phone,
        address: data.address,
        city: data.city,
        settings: {
          bookingWindowDays: data.bookingWindowDays,
          minNoticeMinutes: data.minNoticeMinutes,
          slotIntervalMinutes: data.slotIntervalMinutes,
          cancellationHours: data.cancellationHours,
          allowPayAtVenue: data.allowPayAtVenue,
        },
        updatedAt: new Date(),
      })
      .where(eq(vendors.id, vendor.id))
      .returning();

    return NextResponse.json({
      success: true,
      vendor: {
        id: updated.id,
        name: updated.name,
        slug: updated.slug,
        description: updated.description || "",
        phone: updated.phone,
        address: updated.address,
        city: updated.city,
        settings: updated.settings,
      },
    });
  } catch (err: any) {
    console.error("Vendor settings update error:", err);
    return NextResponse.json(
      { error: err?.issues?.[0]?.message || err?.message || "Failed to update settings" },
      { status: 400 }
    );
  }
}
