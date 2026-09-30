import { describe, it, expect } from "vitest";
import { calculateCommission } from "./commission";

describe("calculateCommission", () => {
  it("calculates default global platform commission (10%) correctly", () => {
    const result = calculateCommission({
      pricePaise: 100000, // ₹1,000
      globalCommissionPct: 10,
    });

    expect(result.commissionPct).toBe(10);
    expect(result.commissionPaise).toBe(10000); // ₹100
    expect(result.vendorNetPaise).toBe(90000); // ₹900
  });

  it("applies vendor-specific commission override when provided", () => {
    const result = calculateCommission({
      pricePaise: 250000, // ₹2,500
      vendorCommissionOverridePct: 15,
      globalCommissionPct: 10,
    });

    expect(result.commissionPct).toBe(15);
    expect(result.commissionPaise).toBe(37500); // ₹375
    expect(result.vendorNetPaise).toBe(212500); // ₹2,125
  });

  it("rounds paise to nearest integer without floating-point drift", () => {
    const result = calculateCommission({
      pricePaise: 49900, // ₹499
      globalCommissionPct: 10,
    });

    expect(result.commissionPaise).toBe(4990); // Exactly ₹49.90 in paise
    expect(result.vendorNetPaise).toBe(44910); // ₹449.10
    expect(result.commissionPaise + result.vendorNetPaise).toBe(result.pricePaise);
  });
});
