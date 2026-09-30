import { NextResponse } from "next/server";
import { VENDOR_CATALOG } from "@/lib/catalog";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const q = searchParams.get("q")?.toLowerCase();
    const category = searchParams.get("category")?.toLowerCase();

    let vendors = Object.values(VENDOR_CATALOG).map((v) => ({
      id: v.id,
      slug: v.id,
      name: v.name,
      category: v.category,
      rating: v.rating,
      reviewCount: v.reviews,
      area: v.area,
      city: v.city,
      description: v.description,
      photos: v.photos,
      startingPrice: Math.min(...v.services.map((s) => s.price)),
    }));

    if (q) {
      vendors = vendors.filter(
        (v) =>
          v.name.toLowerCase().includes(q) ||
          v.area.toLowerCase().includes(q) ||
          v.city.toLowerCase().includes(q) ||
          v.category.toLowerCase().includes(q)
      );
    }

    if (category && category !== "all") {
      vendors = vendors.filter((v) =>
        v.category.toLowerCase().replace(/[^a-z]/g, "").includes(category.replace(/[^a-z]/g, ""))
      );
    }

    return NextResponse.json({
      vendors,
      total: vendors.length,
    });
  } catch (err: any) {
    return NextResponse.json({ error: "Failed to fetch vendors" }, { status: 500 });
  }
}
