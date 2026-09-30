import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { db, eq } from "@slotly/db";
import {
  users,
  organizations,
  members,
  vendors,
  categories,
  services,
  staff,
  workingHours,
} from "@slotly/db/schema";

export const dynamic = "force-dynamic";

const DEMO_ACCOUNTS = [
  {
    email: "customer@slotly.app",
    password: "CustomerPass123!",
    name: "Demo Customer",
    role: "customer",
  },
  {
    email: "vendor@aura-spa.com",
    password: "VendorPass123!",
    name: "Aura Luxury Spa Host",
    role: "vendor",
  },
  {
    email: "admin@slotly.app",
    password: "AdminPass123!",
    name: "Slotly Platform Admin",
    role: "admin",
  },
];

async function initializeDemoData() {
  const reqHeaders = await headers();
  const results: Record<string, string> = {};

  // 1. Ensure Categories Exist
  let catId: string | undefined;
  const existingCats = await db.select().from(categories).limit(1);
  if (existingCats.length > 0) {
    catId = existingCats[0].id;
  } else {
    const [newCat] = await db
      .insert(categories)
      .values({
        name: "Hair & Salons",
        slug: "salon",
        icon: "Scissors",
      })
      .returning();
    catId = newCat.id;
  }

  // 2. Ensure Organization Exists
  const orgId = "org_aura_luxury_demo";
  const orgSlug = "aura-luxury-spa";
  const existingOrg = await db
    .select()
    .from(organizations)
    .where(eq(organizations.id, orgId))
    .limit(1);

  if (existingOrg.length === 0) {
    await db.insert(organizations).values({
      id: orgId,
      name: "Aura Luxury Hair Lounge & Spa",
      slug: orgSlug,
    });
  }

  // 3. Ensure Vendor Exists
  let vendorId: string;
  const existingVendors = await db
    .select()
    .from(vendors)
    .where(eq(vendors.organizationId, orgId))
    .limit(1);

  if (existingVendors.length > 0) {
    vendorId = existingVendors[0].id;
  } else {
    const [newVendor] = await db
      .insert(vendors)
      .values({
        organizationId: orgId,
        slug: orgSlug,
        name: "Aura Luxury Hair Lounge & Spa",
        description:
          "Premier luxury salon and wellness sanctuary offering world-class styling and haircuts.",
        categoryId: catId,
        phone: "+91 98450 12345",
        address: "100ft Road, Indiranagar",
        city: "Bangalore",
        lat: 12.9784,
        lng: 77.6408,
        timezone: "Asia/Kolkata",
        status: "approved",
        commissionPct: "10.00",
        ratingAvg: "4.98",
        ratingCount: 142,
      })
      .returning();
    vendorId = newVendor.id;
  }

  // 4. Ensure Demo Services & Staff Exist
  const existingServices = await db
    .select()
    .from(services)
    .where(eq(services.vendorId, vendorId))
    .limit(1);

  if (existingServices.length === 0) {
    await db.insert(services).values([
      {
        vendorId,
        name: "Classic Haircut & Blowdry",
        description: "Precision haircut, scalp cleanse, and signature blowdry finish.",
        durationMinutes: 45,
        bufferMinutes: 15,
        pricePaise: 49900,
        isActive: true,
      },
      {
        vendorId,
        name: "Swedish Relaxation Therapy",
        description: "Full body relaxation therapy using aromatic organic herbal oils.",
        durationMinutes: 60,
        bufferMinutes: 15,
        pricePaise: 149900,
        isActive: true,
      },
    ]);
  }

  const existingStaff = await db
    .select()
    .from(staff)
    .where(eq(staff.vendorId, vendorId))
    .limit(1);

  if (existingStaff.length === 0) {
    const [st] = await db
      .insert(staff)
      .values({
        vendorId,
        name: "Alex Rivera",
        isActive: true,
      })
      .returning();

    const hours = [1, 2, 3, 4, 5, 6].map((day) => ({
      staffId: st.id,
      weekday: day,
      startTime: "09:00:00",
      endTime: "18:00:00",
    }));
    await db.insert(workingHours).values(hours);
  }

  // 5. Create / Seed Demo Accounts with Better-Auth
  for (const account of DEMO_ACCOUNTS) {
    try {
      const existingUser = await db
        .select()
        .from(users)
        .where(eq(users.email, account.email))
        .limit(1);

      let userId: string;

      if (existingUser.length === 0) {
        // Sign up through better-auth internal api to hash password properly
        const created = await auth.api.signUpEmail({
          body: {
            email: account.email,
            password: account.password,
            name: account.name,
          },
          headers: reqHeaders,
        });

        userId = created.user.id;
        results[account.email] = "created";
      } else {
        userId = existingUser[0].id;
        results[account.email] = "already_exists";
      }

      // Update role explicitly
      await db
        .update(users)
        .set({ role: account.role, emailVerified: true })
        .where(eq(users.id, userId));

      // If vendor host, ensure organization membership as owner
      if (account.role === "vendor") {
        const existingMember = await db
          .select()
          .from(members)
          .where(eq(members.userId, userId))
          .limit(1);

        if (existingMember.length === 0) {
          await db.insert(members).values({
            id: `member_demo_${userId}`,
            organizationId: orgId,
            userId,
            role: "owner",
          });
        }
      }
    } catch (err: any) {
      results[account.email] = `error: ${err?.message || "failed"}`;
    }
  }

  return results;
}

export async function POST() {
  const results = await initializeDemoData();
  return NextResponse.json({ success: true, results });
}

export async function GET() {
  const results = await initializeDemoData();
  return NextResponse.json({
    success: true,
    message: "Demo profiles seeded successfully. You can now log in with the 1-Click demo accounts.",
    results,
  });
}
