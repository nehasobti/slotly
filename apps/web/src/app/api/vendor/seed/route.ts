import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { db, eq } from "@slotly/db";
import { services, staff, workingHours } from "@slotly/db/schema";
import { getOrCreateCurrentVendor } from "@/lib/vendor-helper";

export async function POST() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  const orgId = session?.session?.activeOrganizationId;
  if (!session || !orgId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const vendor = await getOrCreateCurrentVendor(orgId);

  // 1. Seed Realistic Demo Services
  const demoServices = [
    {
      name: "Signature Haircut & Blowdry",
      description: "Precision haircut, luxury scalp cleanse, and signature blowdry finish.",
      durationMinutes: 45,
      bufferMinutes: 15,
      pricePaise: 49900, // ₹499
    },
    {
      name: "Deep Tissue Therapy Massage",
      description: "Targeted full body deep pressure massage to relieve tension and muscle knots.",
      durationMinutes: 60,
      bufferMinutes: 15,
      pricePaise: 149900, // ₹1,499
    },
    {
      name: "Beard Sculpting & Hot Towel",
      description: "Custom beard trim with steam hot-towel infusion and organic oil finish.",
      durationMinutes: 30,
      bufferMinutes: 10,
      pricePaise: 35000, // ₹350
    },
    {
      name: "Hydra Glow Express Facial",
      description: "Deep pore ultrasonic extraction, hyaluronic acid hydration, and cooling sheet mask.",
      durationMinutes: 45,
      bufferMinutes: 15,
      pricePaise: 89900, // ₹899
    },
  ];

  for (const svc of demoServices) {
    const existing = await db
      .select()
      .from(services)
      .where(eq(services.vendorId, vendor.id));

    if (!existing.some((s) => s.name === svc.name)) {
      await db.insert(services).values({
        ...svc,
        vendorId: vendor.id,
        isActive: true,
      });
    }
  }

  // 2. Seed Realistic Demo Staff Roster & Shifts
  const demoStaff = ["Alex Rivera", "Elena Chen", "Sara Khan"];

  for (const staffName of demoStaff) {
    const existing = await db
      .select()
      .from(staff)
      .where(eq(staff.vendorId, vendor.id));

    if (!existing.some((s) => s.name === staffName)) {
      const [newStaff] = await db
        .insert(staff)
        .values({
          vendorId: vendor.id,
          name: staffName,
          isActive: true,
        })
        .returning();

      // Working hours Mon (1) to Sat (6), 09:00 to 18:00
      const hours = [1, 2, 3, 4, 5, 6].map((day) => ({
        staffId: newStaff.id,
        weekday: day,
        startTime: "09:00:00",
        endTime: "18:00:00",
      }));

      await db.insert(workingHours).values(hours);
    }
  }

  return NextResponse.json({ success: true, message: "Demo services and staff loaded successfully!" });
}
