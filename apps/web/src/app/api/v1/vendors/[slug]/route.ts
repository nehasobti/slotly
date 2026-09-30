import { NextResponse } from "next/server";
import { VENDOR_CATALOG } from "@/lib/catalog";

export const dynamic = "force-dynamic";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    const vendor = VENDOR_CATALOG[slug];

    if (!vendor) {
      return NextResponse.json({ error: "Vendor not found" }, { status: 404 });
    }

    return NextResponse.json({
      vendor: {
        id: vendor.id,
        slug: vendor.id,
        name: vendor.name,
        category: vendor.category,
        rating: vendor.rating,
        reviewsCount: vendor.reviews,
        area: vendor.area,
        city: vendor.city,
        hostName: vendor.hostName,
        description: vendor.description,
        photos: vendor.photos,
        services: vendor.services,
        staff: vendor.staff,
        slots: vendor.slots,
        customerReviews: vendor.customerReviews,
      },
    });
  } catch (err: any) {
    return NextResponse.json({ error: "Failed to fetch vendor" }, { status: 500 });
  }
}
