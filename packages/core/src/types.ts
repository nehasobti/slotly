export interface VendorConfig {
  id: string;
  timezone: string; // IANA e.g. "Asia/Kolkata", "Europe/London"
  settings: {
    bookingWindowDays: number;
    minNoticeMinutes: number;
    slotIntervalMinutes: number;
    cancellationHours: number;
    allowPayAtVenue: boolean;
  };
  commissionPct?: number | null;
}

export interface ServiceConfig {
  id: string;
  durationMinutes: number;
  bufferMinutes: number;
  pricePaise: number;
}

export interface WorkingHourWindow {
  weekday: number; // 0 (Sun) - 6 (Sat)
  startTime: string; // "HH:mm"
  endTime: string; // "HH:mm"
}

export interface StaffConfig {
  id: string;
  name: string;
  workingHours: WorkingHourWindow[];
  timeOff: {
    startsAt: Date;
    endsAt: Date;
  }[];
  assignedBookingsCountToday?: number;
}

export interface ExistingBookingWindow {
  id: string;
  staffId: string;
  startsAt: Date; // UTC
  endsAt: Date; // UTC (includes buffer)
  status: "pending_payment" | "confirmed" | "completed" | "cancelled" | "no_show" | "expired";
}

export interface Slot {
  startsAt: string; // ISO UTC
  endsAt: string; // ISO UTC (service end time without buffer or with buffer)
  staffId: string;
  localLabel: string; // "09:30 AM"
  date: string; // "YYYY-MM-DD"
}
