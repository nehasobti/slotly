import { z } from "zod";

export const verifyPaymentSchema = z.object({
  bookingId: z.string().uuid(),
  orderId: z.string().min(1, "Razorpay Order ID is required"),
  paymentId: z.string().min(1, "Razorpay Payment ID is required"),
  signature: z.string().min(1, "Razorpay Signature is required"),
});

export const refundPaymentSchema = z.object({
  paymentId: z.string().uuid(),
  amountPaise: z.number().int().positive(),
  reason: z.string().min(3),
});

export type VerifyPaymentInput = z.infer<typeof verifyPaymentSchema>;
export type RefundPaymentInput = z.infer<typeof refundPaymentSchema>;
