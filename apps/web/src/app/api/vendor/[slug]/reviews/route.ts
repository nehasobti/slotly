import { NextResponse } from "next/server";
import { db, eq, desc } from "@slotly/db";
import { reviews, vendors, users } from "@slotly/db/schema";
import { VENDOR_CATALOG } from "@/lib/catalog";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const resolvedParams = await params;
    const slug = resolvedParams.slug;

    if (!slug) {
      return NextResponse.json({ error: "Vendor slug required" }, { status: 400 });
    }

    // 1. Get base catalog reviews
    const catalogItem = VENDOR_CATALOG[slug];
    const baseReviews = catalogItem?.customerReviews || [];

    // 2. Fetch live database reviews for this vendor (if vendor exists in DB)
    const vendorRecord = await db
      .select()
      .from(vendors)
      .where(eq(vendors.slug, slug))
      .limit(1);

    let dbReviews: any[] = [];
    if (vendorRecord.length > 0) {
      const live = await db
        .select({
          id: reviews.id,
          rating: reviews.rating,
          comment: reviews.comment,
          createdAt: reviews.createdAt,
          author: users.name,
        })
        .from(reviews)
        .leftJoin(users, eq(reviews.customerId, users.id))
        .where(eq(reviews.vendorId, vendorRecord[0].id))
        .orderBy(desc(reviews.createdAt));

      dbReviews = live.map((r) => ({
        id: r.id,
        author: r.author || "Verified Guest",
        date: "Recently",
        rating: r.rating,
        comment: r.comment || "",
        avatarBg: "bg-[#FF385C]",
      }));
    }

    // Combine live reviews first, then base reviews
    const combinedReviews = [...dbReviews, ...baseReviews];

    return NextResponse.json({
      reviews: combinedReviews,
      totalCount: combinedReviews.length,
      averageRating: catalogItem?.rating || 4.95,
    });
  } catch (err: any) {
    console.error("Failed to fetch vendor reviews:", err);
    return NextResponse.json(
      { error: err?.message || "Failed to fetch reviews" },
      { status: 500 }
    );
  }
}
