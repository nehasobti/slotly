import { z } from "zod";

export const createServiceSchema = z.object({
  vendorId: z.string().uuid(),
  name: z.string().min(2, "Service name must be at least 2 characters"),
  description: z.string().optional(),
  durationMinutes: z.number().int().min(5).max(480),
  bufferMinutes: z.number().int().min(0).max(120).default(0),
  pricePaise: z.number().int().min(0, "Price cannot be negative"),
  isActive: z.boolean().default(true),
  staffIds: z.array(z.string().uuid()).default([]),
});

export const updateServiceSchema = createServiceSchema.partial();

export type CreateServiceInput = z.infer<typeof createServiceSchema>;
export type UpdateServiceInput = z.infer<typeof updateServiceSchema>;
