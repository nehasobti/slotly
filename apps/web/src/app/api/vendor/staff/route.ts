import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { db, eq, and, desc } from "@slotly/db";
import { staff, workingHours, members, organizations } from "@slotly/db/schema";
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

const createStaffSchema = z.object({
  name: z.string().min(2, "Staff member name must be at least 2 characters"),
});

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const vendor = await resolveCurrentVendor(session);
  let staffList = await db
    .select()
    .from(staff)
    .where(eq(staff.vendorId, vendor.id))
    .orderBy(desc(staff.createdAt));

  // Automatically seed curated staff & weekly working hours if vendor has none
  if (staffList.length === 0) {
    const demoStaffNames = ["Alex Rivera", "Elena Chen", "Sara Khan"];
    for (const name of demoStaffNames) {
      const [newStaff] = await db
        .insert(staff)
        .values({
          vendorId: vendor.id,
          name,
          isActive: true,
        })
        .returning();

      const hours = [1, 2, 3, 4, 5, 6].map((day) => ({
        staffId: newStaff.id,
        weekday: day,
        startTime: "09:00:00",
        endTime: "18:00:00",
      }));
      await db.insert(workingHours).values(hours);
    }

    staffList = await db
      .select()
      .from(staff)
      .where(eq(staff.vendorId, vendor.id))
      .orderBy(desc(staff.createdAt));
  }

  // Fetch working hours for each staff member
  const staffWithHours = await Promise.all(
    staffList.map(async (member) => {
      const hours = await db
        .select()
        .from(workingHours)
        .where(eq(workingHours.staffId, member.id));

      return {
        ...member,
        workingHours: hours,
      };
    })
  );

  return NextResponse.json({ staff: staffWithHours });
}

export async function POST(request: Request) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const json = await request.json();
    const body = createStaffSchema.parse(json);

    const vendor = await resolveCurrentVendor(session);

    const [newStaff] = await db
      .insert(staff)
      .values({
        vendorId: vendor.id,
        name: body.name,
        isActive: true,
      })
      .returning();

    // Initialize default working hours: Mon (1) to Sat (6), 09:00 to 18:00
    const defaultHours = [1, 2, 3, 4, 5, 6].map((day) => ({
      staffId: newStaff.id,
      weekday: day,
      startTime: "09:00:00",
      endTime: "18:00:00",
    }));

    await db.insert(workingHours).values(defaultHours);

    return NextResponse.json({ staff: newStaff }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.issues?.[0]?.message || err?.message || "Invalid payload" },
      { status: 400 }
    );
  }
}

export async function DELETE(request: Request) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Staff ID is required" }, { status: 400 });
  }

  const vendor = await resolveCurrentVendor(session);

  await db
    .delete(staff)
    .where(and(eq(staff.id, id), eq(staff.vendorId, vendor.id)));

  return NextResponse.json({ success: true });
}

export async function PATCH(request: Request) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const vendor = await resolveCurrentVendor(session);
  const json = await request.json();

  if (!json.id) {
    return NextResponse.json({ error: "Staff ID is required" }, { status: 400 });
  }

  const [updated] = await db
    .update(staff)
    .set({
      isActive: json.isActive,
    })
    .where(and(eq(staff.id, json.id), eq(staff.vendorId, vendor.id)))
    .returning();

  return NextResponse.json({ staff: updated });
}
