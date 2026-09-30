import { format, addMinutes, isBefore, isAfter, areIntervalsOverlapping } from "date-fns";
import { toZonedTime, fromZonedTime } from "date-fns-tz";
import type {
  VendorConfig,
  ServiceConfig,
  StaffConfig,
  ExistingBookingWindow,
  Slot,
} from "./types";

export interface GetAvailableSlotsParams {
  vendor: VendorConfig;
  service: ServiceConfig;
  staffMembers: StaffConfig[];
  existingBookings: ExistingBookingWindow[];
  businessTimeOff?: { startsAt: Date; endsAt: Date }[];
  dateStr: string; // "YYYY-MM-DD"
  now: Date;
}

export function getAvailableSlots({
  vendor,
  service,
  staffMembers,
  existingBookings,
  businessTimeOff = [],
  dateStr,
  now,
}: GetAvailableSlotsParams): Slot[] {
  const { timezone, settings } = vendor;
  const { bookingWindowDays, minNoticeMinutes, slotIntervalMinutes } = settings;
  const totalSlotDuration = service.durationMinutes + service.bufferMinutes;

  // 1. Convert requested date to vendor's timezone and determine weekday
  // Create a base date in vendor time zone for the target day at 00:00:00
  const [yearStr, monthStr, dayStr] = dateStr.split("-");
  const year = parseInt(yearStr, 10);
  const month = parseInt(monthStr, 10) - 1;
  const day = parseInt(dayStr, 10);

  // We can construct a reference local midnight date
  const targetDateLocal = new Date(Date.UTC(year, month, day, 0, 0, 0));
  const zonedReference = toZonedTime(targetDateLocal, timezone);
  const weekday = zonedReference.getDay(); // 0-6

  // Notice boundary and booking window boundary in UTC
  const earliestAllowedUtc = addMinutes(now, minNoticeMinutes);
  const latestAllowedUtc = addMinutes(now, bookingWindowDays * 24 * 60);

  const slotsMap = new Map<string, { slot: Slot; staffId: string; load: number }[]>();

  // Filter relevant bookings (only pending_payment and confirmed occupy the slot)
  const activeBookings = existingBookings.filter(
    (b) => b.status === "pending_payment" || b.status === "confirmed",
  );

  for (const staff of staffMembers) {
    const dayWorkingHours = staff.workingHours.filter((wh) => wh.weekday === weekday);
    if (dayWorkingHours.length === 0) continue;

    for (const shift of dayWorkingHours) {
      // Local shift boundaries (support both "HH:mm" and "HH:mm:ss")
      const formatTime = (t: string) => (t.length === 5 ? `${t}:00` : t);
      const shiftStartLocalStr = `${dateStr}T${formatTime(shift.startTime)}`;
      const shiftEndLocalStr = `${dateStr}T${formatTime(shift.endTime)}`;

      // Convert local string into exact UTC Date using timezone
      const shiftStartUtc = fromZonedTime(shiftStartLocalStr, timezone);
      const shiftEndUtc = fromZonedTime(shiftEndLocalStr, timezone);

      let currentSlotStartUtc = shiftStartUtc;

      while (true) {
        const currentSlotEndUtc = addMinutes(currentSlotStartUtc, service.durationMinutes);
        const currentSlotBlockedUntilUtc = addMinutes(currentSlotStartUtc, totalSlotDuration);

        // If the slot with buffer exceeds the shift boundary, break
        if (isAfter(currentSlotBlockedUntilUtc, shiftEndUtc)) {
          break;
        }

        // Check if slot starts before notice period or after booking window
        if (
          isBefore(currentSlotStartUtc, earliestAllowedUtc) ||
          isAfter(currentSlotStartUtc, latestAllowedUtc)
        ) {
          currentSlotStartUtc = addMinutes(currentSlotStartUtc, slotIntervalMinutes);
          continue;
        }

        // Check business time-off overlap
        const hasBusinessTimeOffOverlap = businessTimeOff.some((off) =>
          areIntervalsOverlapping(
            { start: currentSlotStartUtc, end: currentSlotBlockedUntilUtc },
            { start: off.startsAt, end: off.endsAt },
            { inclusive: false },
          ),
        );

        if (hasBusinessTimeOffOverlap) {
          currentSlotStartUtc = addMinutes(currentSlotStartUtc, slotIntervalMinutes);
          continue;
        }

        // Check staff time-off overlap
        const hasStaffTimeOffOverlap = staff.timeOff.some((off) =>
          areIntervalsOverlapping(
            { start: currentSlotStartUtc, end: currentSlotBlockedUntilUtc },
            { start: off.startsAt, end: off.endsAt },
            { inclusive: false },
          ),
        );

        if (hasStaffTimeOffOverlap) {
          currentSlotStartUtc = addMinutes(currentSlotStartUtc, slotIntervalMinutes);
          continue;
        }

        // Check staff existing bookings overlap
        const hasBookingOverlap = activeBookings.some(
          (b) =>
            b.staffId === staff.id &&
            areIntervalsOverlapping(
              { start: currentSlotStartUtc, end: currentSlotBlockedUntilUtc },
              { start: b.startsAt, end: b.endsAt },
              { inclusive: false },
            ),
        );

        if (hasBookingOverlap) {
          currentSlotStartUtc = addMinutes(currentSlotStartUtc, slotIntervalMinutes);
          continue;
        }

        // Format local label (e.g., "09:30 AM")
        const localZoned = toZonedTime(currentSlotStartUtc, timezone);
        const localLabel = format(localZoned, "hh:mm a");
        const slotKey = currentSlotStartUtc.toISOString();

        const newSlot: Slot = {
          startsAt: currentSlotStartUtc.toISOString(),
          endsAt: currentSlotEndUtc.toISOString(),
          staffId: staff.id,
          localLabel,
          date: dateStr,
        };

        const existingOptions = slotsMap.get(slotKey) || [];
        existingOptions.push({
          slot: newSlot,
          staffId: staff.id,
          load: staff.assignedBookingsCountToday ?? 0,
        });
        slotsMap.set(slotKey, existingOptions);

        currentSlotStartUtc = addMinutes(currentSlotStartUtc, slotIntervalMinutes);
      }
    }
  }

  // Merge and sort slots
  const result: Slot[] = [];
  const sortedTimes = Array.from(slotsMap.keys()).sort();

  for (const time of sortedTimes) {
    const options = slotsMap.get(time)!;
    // Pick the staff member with least booking load today for fairness
    options.sort((a, b) => a.load - b.load);
    result.push(options[0].slot);
  }

  return result;
}
