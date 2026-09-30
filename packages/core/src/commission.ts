export interface CommissionCalculationInput {
  pricePaise: number;
  vendorCommissionOverridePct?: number | null;
  globalCommissionPct: number;
}

export interface CommissionCalculationResult {
  pricePaise: number;
  commissionPct: number;
  commissionPaise: number;
  vendorNetPaise: number;
}

export function calculateCommission({
  pricePaise,
  vendorCommissionOverridePct,
  globalCommissionPct,
}: CommissionCalculationInput): CommissionCalculationResult {
  const commissionPct =
    vendorCommissionOverridePct !== null && vendorCommissionOverridePct !== undefined
      ? vendorCommissionOverridePct
      : globalCommissionPct;

  const commissionPaise = Math.round((pricePaise * commissionPct) / 100);
  const vendorNetPaise = pricePaise - commissionPaise;

  return {
    pricePaise,
    commissionPct,
    commissionPaise,
    vendorNetPaise,
  };
}
