import { z } from "zod";

export const workingHourEntrySchema = z.object({
  weekday: z.number().int().min(0).max(6), // 0: Sunday, 6: Saturday
  startTime: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/, "Format HH:mm (e.g. 09:30)"),
  endTime: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/, "Format HH:mm (e.g. 17:30)"),
});

export const createStaffSchema = z.object({
  vendorId: z.string().uuid(),
  userId: z.string().optional().nullable(),
  name: z.string().min(2, "Staff name must be at least 2 characters"),
  avatarKey: z.string().optional().nullable(),
  isActive: z.boolean().default(true),
  workingHours: z.array(workingHourEntrySchema).default([]),
});

export const createTimeOffSchema = z.object({
  vendorId: z.string().uuid(),
  staffId: z.string().uuid().optional().nullable(), // null means entire business
  startsAt: z.string().datetime(),
  endsAt: z.string().datetime(),
  reason: z.string().min(2, "Reason is required"),
});

export type WorkingHourEntry = z.infer<typeof workingHourEntrySchema>;
export type CreateStaffInput = z.infer<typeof createStaffSchema>;
export type CreateTimeOffInput = z.infer<typeof createTimeOffSchema>;
