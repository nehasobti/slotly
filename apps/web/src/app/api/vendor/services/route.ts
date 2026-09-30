import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { db } from "@slotly/db";
import { services } from "@slotly/db/schema";
import { getOrCreateCurrentVendor } from "@/lib/vendor-helper";
import { eq, and, desc } from "drizzle-orm";
import { z } from "zod";

const createServiceSchema = z.object({
  name: z.string().min(2, "Service name must be at least 2 characters"),
  description: z.string().optional(),
  durationMinutes: z.number().int().min(5).max(480),
  bufferMinutes: z.number().int().min(0).max(120).default(0),
  priceRupees: z.number().min(0),
});

export async function GET() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  const orgId = session?.session?.activeOrganizationId;
  if (!session || !orgId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const vendor = await getOrCreateCurrentVendor(orgId);
  const vendorServices = await db
    .select()
    .from(services)
    .where(eq(services.vendorId, vendor.id))
    .orderBy(desc(services.createdAt));

  return NextResponse.json({ services: vendorServices });
}

export async function POST(request: Request) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  const orgId = session?.session?.activeOrganizationId;
  if (!session || !orgId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const json = await request.json();
    const body = createServiceSchema.parse(json);

    const vendor = await getOrCreateCurrentVendor(orgId);

    const [newService] = await db
      .insert(services)
      .values({
        vendorId: vendor.id,
        name: body.name,
        description: body.description || null,
        durationMinutes: body.durationMinutes,
        bufferMinutes: body.bufferMinutes,
        pricePaise: Math.round(body.priceRupees * 100),
        isActive: true,
      })
      .returning();

    return NextResponse.json({ service: newService }, { status: 201 });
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

  const orgId = session?.session?.activeOrganizationId;
  if (!session || !orgId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Service ID is required" }, { status: 400 });
  }

  const vendor = await getOrCreateCurrentVendor(orgId);

  await db
    .delete(services)
    .where(and(eq(services.id, id), eq(services.vendorId, vendor.id)));

  return NextResponse.json({ success: true });
}
