import { describe, it, expect } from "vitest";
import { canCancel, calculateRefundAmount } from "./cancellation";

describe("canCancel & calculateRefundAmount", () => {
  const policy = {
    cancellationHours: 24, // 24h free cancellation
    allowRefundAfterWindow: false,
    lateRefundPct: 0,
  };

  it("permits cancellation when booking is confirmed and in future", () => {
    const now = new Date("2026-10-01T10:00:00Z");
    const startsAt = new Date("2026-10-03T10:00:00Z"); // 48h away

    const result = canCancel(
      {
        startsAt,
        pricePaise: 150000,
        status: "confirmed",
        cancelledBy: "customer",
      },
      now
    );

    expect(result).toBe(true);
  });

  it("prevents customer cancellation when appointment start time has already passed", () => {
    const now = new Date("2026-10-01T12:00:00Z");
    const startsAt = new Date("2026-10-01T10:00:00Z"); // 2h in the past

    const result = canCancel(
      {
        startsAt,
        pricePaise: 150000,
        status: "confirmed",
        cancelledBy: "customer",
      },
      now
    );

    expect(result).toBe(false);
  });

  it("provides 100% refund when cancelled before the 24h cutoff", () => {
    const now = new Date("2026-10-01T10:00:00Z");
    const startsAt = new Date("2026-10-03T10:00:00Z"); // 48h before start (>= 24h)

    const refund = calculateRefundAmount(
      {
        startsAt,
        pricePaise: 80000, // ₹800
        status: "confirmed",
        cancelledBy: "customer",
      },
      now,
      policy
    );

    expect(refund).toBe(80000); // 100% refund
  });

  it("provides 0 refund when customer cancels within the 24h penalty window", () => {
    const now = new Date("2026-10-01T10:00:00Z");
    const startsAt = new Date("2026-10-01T16:00:00Z"); // 6h before start (< 24h)

    const refund = calculateRefundAmount(
      {
        startsAt,
        pricePaise: 80000,
        status: "confirmed",
        cancelledBy: "customer",
      },
      now,
      policy
    );

    expect(refund).toBe(0);
  });

  it("always provides 100% refund if cancelled by vendor or admin", () => {
    const now = new Date("2026-10-01T10:00:00Z");
    const startsAt = new Date("2026-10-01T11:00:00Z"); // 1 hour before start

    const refund = calculateRefundAmount(
      {
        startsAt,
        pricePaise: 80000,
        status: "confirmed",
        cancelledBy: "vendor",
      },
      now,
      policy
    );

    expect(refund).toBe(80000); // 100% refund regardless of time
  });
});
