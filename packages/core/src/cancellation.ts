export interface CancellationPolicy {
  cancellationHours: number; // e.g. 24 hours before
  allowRefundAfterWindow?: boolean;
  lateRefundPct?: number; // e.g. 50%
}

export interface BookingCancellationCheckInput {
  startsAt: Date;
  pricePaise: number;
  status: "pending_payment" | "confirmed" | "completed" | "cancelled" | "no_show" | "expired";
  cancelledBy: "customer" | "vendor" | "admin";
}

export function canCancel(booking: BookingCancellationCheckInput, now: Date): boolean {
  if (booking.status !== "confirmed" && booking.status !== "pending_payment") {
    return false;
  }

  // Once the booking has started or passed, customer cannot cancel
  if (booking.cancelledBy === "customer" && now >= booking.startsAt) {
    return false;
  }

  return true;
}

export function calculateRefundAmount(
  booking: BookingCancellationCheckInput,
  now: Date,
  policy: CancellationPolicy,
): number {
  // If cancelled by vendor or admin, always 100% refund
  if (booking.cancelledBy === "vendor" || booking.cancelledBy === "admin") {
    return booking.pricePaise;
  }

  const hoursUntilStart = (booking.startsAt.getTime() - now.getTime()) / (1000 * 60 * 60);

  // If customer cancels within free cancellation window
  if (hoursUntilStart >= policy.cancellationHours) {
    return booking.pricePaise;
  }

  // If late refund is permitted with a percentage
  if (policy.allowRefundAfterWindow && policy.lateRefundPct) {
    return Math.round((booking.pricePaise * policy.lateRefundPct) / 100);
  }

  return 0;
}
