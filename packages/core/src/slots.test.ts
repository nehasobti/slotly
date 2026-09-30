import { describe, it, expect } from "vitest";
import { getAvailableSlots } from "./slots";

describe("getAvailableSlots slot generation engine", () => {
  const mockVendor = {
    id: "v-1",
    timezone: "Asia/Kolkata",
    settings: {
      bookingWindowDays: 30,
      minNoticeMinutes: 60, // 1 hour notice
      slotIntervalMinutes: 30,
      cancellationHours: 24,
      allowPayAtVenue: true,
    },
  };

  const mockService = {
    id: "svc-1",
    durationMinutes: 45,
    bufferMinutes: 15, // 45m service + 15m buffer = 60m block
    pricePaise: 100000,
  };

  const mockStaff = [
    {
      id: "st-1",
      name: "Alex Rivera",
      workingHours: [
        { weekday: 1, startTime: "09:00:00", endTime: "17:00:00" }, // Monday 9-5
      ],
      timeOff: [],
    },
  ];

  it("generates slots stepped by slotIntervalMinutes during working hours", () => {
    // 2026-10-05 is a Monday (weekday 1)
    const now = new Date("2026-10-05T02:00:00Z"); // 07:30 AM IST (well before 9 AM)

    const slots = getAvailableSlots({
      vendor: mockVendor,
      service: mockService,
      staffMembers: mockStaff,
      existingBookings: [],
      dateStr: "2026-10-05",
      now,
    });

    expect(slots.length).toBeGreaterThan(0);
    // Should contain morning slot
    const slotLabels = slots.map((s) => s.localLabel);
    expect(slotLabels).toContain("09:00 AM");
    expect(slotLabels).toContain("09:30 AM");
    expect(slotLabels).toContain("10:00 AM");
  });

  it("excludes slots that clash with existing confirmed bookings", () => {
    const now = new Date("2026-10-05T02:00:00Z");

    // 10:00 AM IST to 11:00 AM IST booked
    const bookedStart = new Date("2026-10-05T04:30:00Z"); // 10:00 AM IST
    const bookedEnd = new Date("2026-10-05T05:30:00Z"); // 11:00 AM IST

    const slots = getAvailableSlots({
      vendor: mockVendor,
      service: mockService,
      staffMembers: mockStaff,
      existingBookings: [
        {
          id: "bk-1",
          staffId: "st-1",
          startsAt: bookedStart,
          endsAt: bookedEnd,
          status: "confirmed",
        },
      ],
      dateStr: "2026-10-05",
      now,
    });

    const slotLabels = slots.map((s) => s.localLabel);
    expect(slotLabels).not.toContain("10:00 AM");
    expect(slotLabels).not.toContain("10:30 AM");
  });

  it("enforces minimum notice window (minNoticeMinutes)", () => {
    // Now is 08:30 AM IST (03:00 UTC) with 60m notice -> earliest slot is 09:30 AM IST
    const now = new Date("2026-10-05T03:00:00Z");

    const slots = getAvailableSlots({
      vendor: mockVendor,
      service: mockService,
      staffMembers: mockStaff,
      existingBookings: [],
      dateStr: "2026-10-05",
      now,
    });

    const slotLabels = slots.map((s) => s.localLabel);
    // 09:00 AM is within 60 mins notice of 08:30 AM, so it should be excluded
    expect(slotLabels).not.toContain("09:00 AM");
    // 09:30 AM or later should be allowed
    expect(slotLabels).toContain("10:00 AM");
  });
});
