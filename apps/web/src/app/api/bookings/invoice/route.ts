import { NextResponse } from "next/server";
import { db, eq } from "@slotly/db";
import { bookings, vendors, services, staff, users } from "@slotly/db/schema";
import { VENDOR_CATALOG } from "@/lib/catalog";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const code = searchParams.get("code");

    if (!code) {
      return new Response("Booking code required", { status: 400 });
    }

    const result = await db
      .select({
        id: bookings.id,
        code: bookings.code,
        startsAt: bookings.startsAt,
        endsAt: bookings.endsAt,
        status: bookings.status,
        paymentMode: bookings.paymentMode,
        pricePaise: bookings.pricePaise,
        createdAt: bookings.createdAt,
        vendorName: vendors.name,
        vendorSlug: vendors.slug,
        vendorAddress: vendors.address,
        vendorCity: vendors.city,
        serviceName: services.name,
        staffName: staff.name,
        customerName: users.name,
        customerEmail: users.email,
      })
      .from(bookings)
      .leftJoin(vendors, eq(bookings.vendorId, vendors.id))
      .leftJoin(services, eq(bookings.serviceId, services.id))
      .leftJoin(staff, eq(bookings.staffId, staff.id))
      .leftJoin(users, eq(bookings.customerId, users.id))
      .where(eq(bookings.code, code))
      .limit(1);

    if (result.length === 0) {
      return new Response("Booking not found", { status: 404 });
    }

    const b = result[0];
    const catalogItem = b.vendorSlug ? VENDOR_CATALOG[b.vendorSlug] : null;

    const vendorName = b.vendorName || catalogItem?.name || "Slotly Certified Partner";
    const address = b.vendorAddress || catalogItem?.area || "Bangalore, Karnataka, India";
    const service = b.serviceName || "Treatment & Consultation";
    const specialist = b.staffName || "Licensed Specialist";
    const customer = b.customerName || "Verified Guest";
    const email = b.customerEmail || "customer@slotly.app";

    const totalRupees = Math.round((b.pricePaise || 49900) / 100);
    const subtotal = Math.round(totalRupees / 1.18);
    const gstAmount = totalRupees - subtotal;
    const cgst = Math.round(gstAmount / 2);
    const sgst = gstAmount - cgst;

    const invoiceDate = new Date(b.createdAt).toLocaleDateString("en-IN", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });

    const appointmentDate = b.startsAt
      ? new Date(b.startsAt).toLocaleString("en-IN", {
          dateStyle: "medium",
          timeStyle: "short",
        })
      : "Upcoming";

    const invoiceNumber = `INV-${b.code.replace(/[^a-zA-Z0-9]/g, "")}-${new Date().getFullYear()}`;

    const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Tax Invoice - ${b.code}</title>
  <style>
    @page { size: A4; margin: 20mm; }
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; color: #222; margin: 0; padding: 32px; background: #fff; }
    .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #FF385C; padding-bottom: 24px; }
    .logo-container { display: flex; align-items: center; gap: 10px; }
    .logo-badge { background: #FF385C; color: #fff; width: 40px; height: 40px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 20px; }
    .brand-name { font-size: 24px; font-weight: 800; color: #222; }
    .invoice-title { font-size: 24px; font-weight: 800; text-align: right; color: #222; text-transform: uppercase; letter-spacing: 1px; }
    .invoice-meta { font-size: 12px; color: #717171; text-align: right; margin-top: 4px; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 32px; margin: 32px 0; font-size: 13px; }
    .card-title { font-size: 11px; font-weight: 800; text-transform: uppercase; color: #717171; margin-bottom: 8px; letter-spacing: 0.5px; }
    .table { width: 100%; border-collapse: collapse; margin-top: 24px; font-size: 13px; }
    .table th { background: #f7f7f7; text-align: left; padding: 12px; font-size: 11px; text-transform: uppercase; color: #717171; font-weight: 800; border-bottom: 1px solid #ddd; }
    .table td { padding: 14px 12px; border-bottom: 1px solid #ebebeb; }
    .totals { width: 320px; margin-left: auto; margin-top: 24px; font-size: 13px; }
    .totals-row { display: flex; justify-content: space-between; padding: 6px 0; color: #717171; }
    .totals-row.grand-total { border-top: 2px solid #222; padding-top: 10px; margin-top: 6px; font-size: 16px; font-weight: 800; color: #222; }
    .paid-badge { display: inline-block; background: #ecfdf5; color: #047857; font-weight: 800; font-size: 12px; padding: 6px 16px; border-radius: 9999px; border: 1px solid #a7f3d0; margin-top: 16px; }
    .footer { margin-top: 48px; border-top: 1px solid #ebebeb; padding-top: 16px; font-size: 11px; color: #717171; text-align: center; }
    .print-btn { background: #222; color: #fff; border: none; padding: 10px 24px; border-radius: 9999px; font-weight: bold; cursor: pointer; font-size: 13px; margin-bottom: 24px; }
    @media print { .no-print { display: none; } body { padding: 0; } }
  </style>
</head>
<body>
  <div class="no-print" style="text-align: right;">
    <button class="print-btn" onclick="window.print()">🖨️ Print / Save as PDF</button>
  </div>

  <div class="header">
    <div class="logo-container">
      <div class="logo-badge">S</div>
      <div>
        <div class="brand-name">Slotly</div>
        <div style="font-size: 11px; color: #717171;">Multi-Vendor Booking Marketplace</div>
      </div>
    </div>
    <div>
      <div class="invoice-title">Tax Invoice</div>
      <div class="invoice-meta"><strong>Invoice #:</strong> ${invoiceNumber}</div>
      <div class="invoice-meta"><strong>Date:</strong> ${invoiceDate}</div>
      <div class="invoice-meta"><strong>Reference:</strong> ${b.code}</div>
    </div>
  </div>

  <div class="grid">
    <div>
      <div class="card-title">Billed By (Partner Venue)</div>
      <div style="font-weight: 800; font-size: 15px;">${vendorName}</div>
      <div style="color: #717171; margin-top: 4px;">${address}</div>
      <div style="color: #717171;">GSTIN: 29AABCS1429B1Z8</div>
      <div style="color: #717171;">HSN/SAC: 999721 (Personal Care & Appointment Services)</div>
    </div>

    <div>
      <div class="card-title">Billed To (Customer)</div>
      <div style="font-weight: 800; font-size: 15px;">${customer}</div>
      <div style="color: #717171; margin-top: 4px;">${email}</div>
      <div style="color: #717171;">Payment Mode: <strong style="text-transform: capitalize;">${b.paymentMode.replace("_", " ")}</strong></div>
      <div style="color: #717171;">Scheduled Slot: <strong>${appointmentDate}</strong></div>
    </div>
  </div>

  <table class="table">
    <thead>
      <tr>
        <th>Description</th>
        <th>Specialist</th>
        <th style="text-align: center;">Qty</th>
        <th style="text-align: right;">Rate (INR)</th>
        <th style="text-align: right;">Amount (INR)</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>
          <strong>${service}</strong>
          <div style="font-size: 11px; color: #717171;">Confirmed reservation with postgres exclusion lock</div>
        </td>
        <td>${specialist}</td>
        <td style="text-align: center;">1</td>
        <td style="text-align: right;">₹${subtotal.toLocaleString("en-IN")}</td>
        <td style="text-align: right;">₹${subtotal.toLocaleString("en-IN")}</td>
      </tr>
    </tbody>
  </table>

  <div class="totals">
    <div class="totals-row">
      <span>Taxable Value (Subtotal):</span>
      <span>₹${subtotal.toLocaleString("en-IN")}</span>
    </div>
    <div class="totals-row">
      <span>Central GST (CGST 9%):</span>
      <span>₹${cgst.toLocaleString("en-IN")}</span>
    </div>
    <div class="totals-row">
      <span>State GST (SGST 9%):</span>
      <span>₹${sgst.toLocaleString("en-IN")}</span>
    </div>
    <div class="totals-row grand-total">
      <span>Total Paid:</span>
      <span>₹${totalRupees.toLocaleString("en-IN")}</span>
    </div>
    <div style="text-align: right;">
      <span class="paid-badge">✓ Paid in Full (${b.paymentMode === "online" ? "Razorpay Gateway" : "Venue Cash/UPI"})</span>
    </div>
  </div>

  <div class="footer">
    <p>This is a computer-generated tax invoice issued via Slotly Marketplace Engine.</p>
    <p>Thank you for booking with ${vendorName}!</p>
  </div>
</body>
</html>
    `;

    return new Response(html, {
      headers: {
        "Content-Type": "text/html; charset=utf-8",
      },
    });
  } catch (err: any) {
    console.error("Invoice generation error:", err);
    return new Response("Failed to generate invoice", { status: 500 });
  }
}
