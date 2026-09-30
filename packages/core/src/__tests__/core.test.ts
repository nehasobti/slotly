import { describe, it, expect } from "vitest";
import { calculateCommission } from "../commission";
import { canCancel, calculateRefundAmount } from "../cancellation";
import { getAvailableSlots } from "../slots";
import type { VendorConfig, ServiceConfig, StaffConfig } from "../types";

describe("Commission Logic", () => {
  it("calculates commission using vendor override if present", () => {
    const res = calculateCommission({
      pricePaise: 10000, // 100 INR
      vendorCommissionOverridePct: 15,
      globalCommissionPct: 20,
    });

    expect(res.commissionPct).toBe(15);
    expect(res.commissionPaise).toBe(1500);
    expect(res.vendorNetPaise).toBe(8500);
  });

  it("calculates commission using global rate when vendor override is null", () => {
    const res = calculateCommission({
      pricePaise: 10000,
      vendorCommissionOverridePct: null,
      globalCommissionPct: 20,
    });

    expect(res.commissionPct).toBe(20);
    expect(res.commissionPaise).toBe(2000);
    expect(res.vendorNetPaise).toBe(8000);
  });
});

describe("Cancellation and Refund Policy", () => {
  const policy = { cancellationHours: 24, allowRefundAfterWindow: true, lateRefundPct: 50 };
  const futureBookingDate = new Date("2026-10-10T10:00:00Z");

  it("validates canCancel status correctly", () => {
    expect(
      canCancel(
        {
          startsAt: futureBookingDate,
          pricePaise: 5000,
          status: "confirmed",
          cancelledBy: "customer",
        },
        new Date("2026-10-09T00:00:00Z"),
      ),
    ).toBe(true);

    expect(
      canCancel(
        {
          startsAt: futureBookingDate,
          pricePaise: 5000,
          status: "completed",
          cancelledBy: "customer",
        },
        new Date("2026-10-09T00:00:00Z"),
      ),
    ).toBe(false);
  });

  it("gives full refund if cancelled by vendor regardless of timing", () => {
    const refund = calculateRefundAmount(
      {
        startsAt: futureBookingDate,
        pricePaise: 5000,
        status: "confirmed",
        cancelledBy: "vendor",
      },
      new Date("2026-10-10T09:00:00Z"), // 1 hour before
      policy,
    );

    expect(refund).toBe(5000);
  });

  it("gives full refund if customer cancels before cancellation window (e.g. >24h)", () => {
    const refund = calculateRefundAmount(
      {
        startsAt: futureBookingDate,
        pricePaise: 5000,
        status: "confirmed",
        cancelledBy: "customer",
      },
      new Date("2026-10-08T10:00:00Z"), // 48 hours before
      policy,
    );

    expect(refund).toBe(5000);
  });

  it("gives late partial refund if customer cancels inside window and policy permits", () => {
    const refund = calculateRefundAmount(
      {
        startsAt: futureBookingDate,
        pricePaise: 5000,
        status: "confirmed",
        cancelledBy: "customer",
      },
      new Date("2026-10-09T20:00:00Z"), // 14 hours before (< 24h)
      policy,
    );

    expect(refund).toBe(2500); // 50%
  });
});

describe("Slot Generation Engine", () => {
  const vendor: VendorConfig = {
    id: "v1",
    timezone: "Europe/London",
    settings: {
      bookingWindowDays: 7,
      minNoticeMinutes: 120, // 2h notice
      slotIntervalMinutes: 30,
      cancellationHours: 24,
      allowPayAtVenue: false,
    },
  };

  const service: ServiceConfig = {
    id: "s1",
    durationMinutes: 45,
    bufferMinutes: 15, // total 60 mins required
    pricePaise: 5000,
  };

  const staff: StaffConfig = {
    id: "staff1",
    name: "Alex",
    workingHours: [
      { weekday: 1, startTime: "09:00", endTime: "12:00" }, // Mon shift 1
      { weekday: 1, startTime: "13:00", endTime: "17:00" }, // Mon shift 2 (split shift)
    ],
    timeOff: [],
    assignedBookingsCountToday: 0,
  };

  it("generates slots within working hours honoring buffers and interval", () => {
    const slots = getAvailableSlots({
      vendor,
      service,
      staffMembers: [staff],
      existingBookings: [],
      businessTimeOff: [],
      dateStr: "2026-10-05", // A Monday
      now: new Date("2026-10-01T00:00:00Z"),
    });

    expect(slots.length).toBeGreaterThan(0);
    expect(slots[0].localLabel).toBe("09:00 AM");
  });

  it("excludes slots that collide with existing bookings including buffer", () => {
    // Mon shift 1 is 9am-12pm. Suppose a booking is from 09:00 to 10:00 (with buffer)
    const existing = [
      {
        id: "b1",
        staffId: "staff1",
        startsAt: new Date("2026-10-05T08:00:00Z"), // 09:00 BST in October is UTC+1
        endsAt: new Date("2026-10-05T09:00:00Z"), // 10:00 BST
        status: "confirmed" as const,
      },
    ];

    const slots = getAvailableSlots({
      vendor,
      service,
      staffMembers: [staff],
      existingBookings: existing,
      businessTimeOff: [],
      dateStr: "2026-10-05",
      now: new Date("2026-10-01T00:00:00Z"),
    });

    // 09:00 AM should NOT be available
    const has9am = slots.some((s) => s.localLabel === "09:00 AM");
    expect(has9am).toBe(false);
  });
});
