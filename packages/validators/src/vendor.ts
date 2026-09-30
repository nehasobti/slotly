import { z } from "zod";

export const vendorSettingsSchema = z.object({
  bookingWindowDays: z.number().int().min(1).max(90).default(30),
  minNoticeMinutes: z.number().int().min(0).max(1440).default(120),
  slotIntervalMinutes: z
    .number()
    .int()
    .refine((val) => [15, 30, 45, 60].includes(val), {
      message: "Slot interval must be 15, 30, 45, or 60 minutes",
    })
    .default(30),
  cancellationHours: z.number().int().min(0).max(168).default(24),
  allowPayAtVenue: z.boolean().default(false),
});

export const createVendorSchema = z.object({
  name: z.string().min(2, "Business name must be at least 2 characters"),
  slug: z
    .string()
    .min(2, "Slug must be at least 2 characters")
    .regex(/^[a-z0-9-]+$/, "Slug must only contain lowercase letters, numbers, and hyphens"),
  description: z.string().optional(),
  categoryId: z.string().uuid("Invalid category ID"),
  phone: z.string().min(5, "Phone number is too short"),
  address: z.string().min(5, "Full address is required"),
  city: z.string().min(2, "City is required"),
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
  timezone: z.string().min(1, "Timezone is required").default("Asia/Kolkata"),
  settings: vendorSettingsSchema.default({}),
});

export const updateVendorSchema = createVendorSchema.partial().extend({
  status: z.enum(["pending", "approved", "rejected", "suspended"]).optional(),
  commissionPct: z.number().min(0).max(100).nullable().optional(),
  razorpayAccountId: z.string().optional().nullable(),
});

export type VendorSettings = z.infer<typeof vendorSettingsSchema>;
export type CreateVendorInput = z.infer<typeof createVendorSchema>;
export type UpdateVendorInput = z.infer<typeof updateVendorSchema>;
