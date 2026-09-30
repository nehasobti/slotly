import { z } from "zod";

export const getAvailableSlotsQuerySchema = z.object({
  vendorSlug: z.string().min(1),
  serviceId: z.string().uuid(),
  staffId: z.string().uuid().optional(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Format must be YYYY-MM-DD"),
});

export const createBookingSchema = z.object({
  serviceId: z.string().uuid(),
  staffId: z.string().uuid().nullable().optional(), // null means "any available"
  startsAt: z.string().datetime(), // ISO string in UTC
  paymentMode: z.enum(["online", "at_venue"]),
  customerNote: z.string().max(500).optional(),
});

export const cancelBookingSchema = z.object({
  reason: z.string().min(3, "Cancellation reason must be at least 3 characters"),
});

export const rescheduleBookingSchema = z.object({
  startsAt: z.string().datetime(),
  staffId: z.string().uuid().nullable().optional(),
});

export type GetAvailableSlotsQuery = z.infer<typeof getAvailableSlotsQuerySchema>;
export type CreateBookingInput = z.infer<typeof createBookingSchema>;
export type CancelBookingInput = z.infer<typeof cancelBookingSchema>;
export type RescheduleBookingInput = z.infer<typeof rescheduleBookingSchema>;
