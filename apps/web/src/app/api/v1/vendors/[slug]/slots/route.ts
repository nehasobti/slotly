import { NextResponse } from "next/server";
import { VENDOR_CATALOG } from "@/lib/catalog";

export const dynamic = "force-dynamic";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    const { searchParams } = new URL(request.url);
    const date = searchParams.get("date") || "2026-10-01";
    const serviceId = searchParams.get("serviceId");
    const staffId = searchParams.get("staffId");

    const vendor = VENDOR_CATALOG[slug];
    if (!vendor) {
      return NextResponse.json({ error: "Vendor not found" }, { status: 404 });
    }

    const defaultSlots = [
      { time: "09:00 AM", available: true },
      { time: "10:00 AM", available: true },
      { time: "11:30 AM", available: true },
      { time: "01:30 PM", available: true },
      { time: "03:00 PM", available: true },
      { time: "04:30 PM", available: true },
      { time: "05:30 PM", available: true },
    ];

    return NextResponse.json({
      date,
      vendorSlug: slug,
      serviceId,
      staffId,
      bufferMinutes: 15,
      slots: defaultSlots,
    });
  } catch (err: any) {
    return NextResponse.json({ error: "Failed to generate slots" }, { status: 500 });
  }
}
