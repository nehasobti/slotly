import { Pool, neonConfig } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-serverless";
import ws from "ws";
import * as dotenv from "dotenv";
import * as path from "path";
import * as schema from "./schema";
import { eq } from "drizzle-orm";

dotenv.config({ path: path.resolve(__dirname, "../../../.env") });
dotenv.config({ path: path.resolve(__dirname, "../../../apps/web/.env.local") });
dotenv.config({ path: path.resolve(__dirname, "../.env") });

if (typeof WebSocket === "undefined") {
  neonConfig.webSocketConstructor = ws;
}

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  console.error("❌ DATABASE_URL is not set in environment.");
  process.exit(1);
}

const pool = new Pool({ connectionString });
const db = drizzle(pool, { schema });

async function seed() {
  console.log("🌱 Starting database seed with high-quality demo data...");
  const client = await pool.connect();

  try {
    // 1. Seed Categories
    console.log("🔹 Seeding categories...");
    const categoryData = [
      { name: "Hair & Salons", slug: "salon", icon: "Scissors" },
      { name: "Clinics & Doctors", slug: "clinics", icon: "Stethoscope" },
      { name: "Turfs & Sports", slug: "turfs", icon: "Trophy" },
      { name: "Tutors & Academics", slug: "tutors", icon: "GraduationCap" },
      { name: "Gym & Yoga", slug: "fitness", icon: "Dumbbell" },
      { name: "Auto Detailing", slug: "auto", icon: "Car" },
    ];

    const insertedCategories: Record<string, string> = {};
    for (const cat of categoryData) {
      const existing = await db
        .select()
        .from(schema.categories)
        .where(eq(schema.categories.slug, cat.slug))
        .limit(1);

      if (existing.length > 0) {
        insertedCategories[cat.slug] = existing[0].id;
      } else {
        const [created] = await db
          .insert(schema.categories)
          .values(cat)
          .returning();
        insertedCategories[cat.slug] = created.id;
      }
    }

    // 2. Seed Demo Organization & Vendor: Aura Luxury Hair Lounge & Spa
    console.log("🔹 Seeding demo organization and vendor...");
    const orgId = "org_aura_luxury_demo";
    const orgSlug = "aura-luxury-spa";

    const existingOrg = await db
      .select()
      .from(schema.organizations)
      .where(eq(schema.organizations.id, orgId))
      .limit(1);

    if (existingOrg.length === 0) {
      await db.insert(schema.organizations).values({
        id: orgId,
        name: "Aura Luxury Hair Lounge & Spa",
        slug: orgSlug,
      });
    }

    let vendorId: string;
    const existingVendor = await db
      .select()
      .from(schema.vendors)
      .where(eq(schema.vendors.organizationId, orgId))
      .limit(1);

    if (existingVendor.length > 0) {
      vendorId = existingVendor[0].id;
    } else {
      const [v] = await db
        .insert(schema.vendors)
        .values({
          organizationId: orgId,
          slug: orgSlug,
          name: "Aura Luxury Hair Lounge & Spa",
          description:
            "Premier luxury salon and wellness sanctuary offering world-class styling, haircuts, and rejuvenation therapies.",
          categoryId: insertedCategories["salon"],
          phone: "+91 98450 12345",
          address: "100ft Road, Near CMH Junction, Indiranagar",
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
      vendorId = v.id;
    }

    // 3. Seed Services for Aura Luxury
    console.log("🔹 Seeding services...");
    const sampleServices = [
      {
        name: "Classic Haircut & Blowdry",
        description: "Precision haircut, scalp cleanse, and signature blowdry finish.",
        durationMinutes: 45,
        bufferMinutes: 15,
        pricePaise: 49900, // ₹499
      },
      {
        name: "Swedish Relaxation Therapy",
        description: "Full body relaxation therapy using aromatic organic herbal oils.",
        durationMinutes: 60,
        bufferMinutes: 15,
        pricePaise: 149900, // ₹1,499
      },
      {
        name: "Beard Sculpting & Hot Towel",
        description: "Custom beard shaping with steam hot-towel infusion and organic oil finish.",
        durationMinutes: 30,
        bufferMinutes: 10,
        pricePaise: 35000, // ₹350
      },
      {
        name: "Hydra Glow Express Facial",
        description: "Deep pore extraction, hyaluronic acid hydration, and cooling sheet mask.",
        durationMinutes: 45,
        bufferMinutes: 15,
        pricePaise: 89900, // ₹899
      },
    ];

    for (const svc of sampleServices) {
      const existing = await db
        .select()
        .from(schema.services)
        .where(
          eq(schema.services.vendorId, vendorId)
        );
      
      const alreadyHas = existing.some((s) => s.name === svc.name);
      if (!alreadyHas) {
        await db.insert(schema.services).values({
          ...svc,
          vendorId,
          isActive: true,
        });
      }
    }

    // 4. Seed Staff & Working Hours
    console.log("🔹 Seeding staff roster and working shifts...");
    const sampleStaff = [
      { name: "Alex Rivera", role: "Master Stylist" },
      { name: "Elena Chen", role: "Lead Wellness Therapist" },
      { name: "Sara Khan", role: "Senior Colorist" },
    ];

    for (const member of sampleStaff) {
      const existing = await db
        .select()
        .from(schema.staff)
        .where(eq(schema.staff.vendorId, vendorId));

      const alreadyHas = existing.some((s) => s.name === member.name);
      if (!alreadyHas) {
        const [createdStaff] = await db
          .insert(schema.staff)
          .values({
            vendorId,
            name: member.name,
            isActive: true,
          })
          .returning();

        // Working hours Mon (1) to Sat (6), 09:00 to 18:00
        const hours = [1, 2, 3, 4, 5, 6].map((day) => ({
          staffId: createdStaff.id,
          weekday: day,
          startTime: "09:00:00",
          endTime: "18:00:00",
        }));
        await db.insert(schema.workingHours).values(hours);
      }
    }

    console.log("✅ Demo seed completed successfully! Database is loaded with rich listings and services.");
  } catch (error) {
    console.error("❌ Seed failed:", error);
    process.exit(1);
  } finally {
    client.release();
    await pool.end();
  }
}

seed();
