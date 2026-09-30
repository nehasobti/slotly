import { db } from "@slotly/db";
import { vendors, organizations } from "@slotly/db/schema";
import { eq } from "drizzle-orm";

export async function getOrCreateCurrentVendor(organizationId: string) {
  // 1. Check if vendor record already exists for this organization
  const existing = await db
    .select()
    .from(vendors)
    .where(eq(vendors.organizationId, organizationId))
    .limit(1);

  if (existing.length > 0) {
    return existing[0];
  }

  // 2. Fetch organization details from Better Auth
  const org = await db
    .select()
    .from(organizations)
    .where(eq(organizations.id, organizationId))
    .limit(1);

  const orgName = org[0]?.name || "My Business";
  const orgSlug = org[0]?.slug || `biz-${Date.now()}`;

  // 3. Create default vendor profile linked to this organization
  const [created] = await db
    .insert(vendors)
    .values({
      organizationId,
      name: orgName,
      slug: orgSlug,
      phone: "+91 98765 43210",
      address: "123 High Street, Business District",
      city: "Mumbai",
      lat: 19.076,
      lng: 72.8777,
      timezone: "Asia/Kolkata",
      status: "approved",
      settings: {
        bookingWindowDays: 30,
        minNoticeMinutes: 60,
        slotIntervalMinutes: 30,
        cancellationHours: 24,
        allowPayAtVenue: true,
      },
    })
    .returning();

  return created;
}
