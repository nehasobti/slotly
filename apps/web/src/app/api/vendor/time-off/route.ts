import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { db, eq, and, desc } from "@slotly/db";
import { timeOff, staff, members, organizations } from "@slotly/db/schema";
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

    const blockouts = await db
      .select({
        id: timeOff.id,
        staffId: timeOff.staffId,
        staffName: staff.name,
        startsAt: timeOff.startsAt,
        endsAt: timeOff.endsAt,
        reason: timeOff.reason,
        createdAt: timeOff.createdAt,
      })
      .from(timeOff)
      .leftJoin(staff, eq(timeOff.staffId, staff.id))
      .where(eq(timeOff.vendorId, vendor.id))
      .orderBy(desc(timeOff.startsAt));

    return NextResponse.json({ blockouts });
  } catch (err: any) {
    console.error("Time-off fetch error:", err);
    return NextResponse.json(
      { error: err?.message || "Failed to load time-off blockouts" },
      { status: 500 }
    );
  }
}

const createTimeOffSchema = z.object({
  staffId: z.string().optional(),
  startsAt: z.string(),
  endsAt: z.string(),
  reason: z.string().min(2, "Reason is required"),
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
    const data = createTimeOffSchema.parse(json);

    const [created] = await db
      .insert(timeOff)
      .values({
        vendorId: vendor.id,
        staffId: data.staffId || null,
        startsAt: new Date(data.startsAt),
        endsAt: new Date(data.endsAt),
        reason: data.reason,
      })
      .returning();

    return NextResponse.json({ success: true, blockout: created });
  } catch (err: any) {
    console.error("Create time-off error:", err);
    return NextResponse.json(
      { error: err?.issues?.[0]?.message || err?.message || "Failed to schedule time off" },
      { status: 400 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const vendor = await resolveCurrentVendor(session);
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "Blockout ID required" }, { status: 400 });
    }

    await db
      .delete(timeOff)
      .where(and(eq(timeOff.id, id), eq(timeOff.vendorId, vendor.id)));

    return NextResponse.json({ success: true });
  } catch (err: any) {
    console.error("Delete time-off error:", err);
    return NextResponse.json(
      { error: err?.message || "Failed to remove blockout" },
      { status: 500 }
    );
  }
}
