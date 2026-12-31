import { z } from "zod";

export const emailVerificationStatusSchema = z.enum(["valid", "failed"]);

export const emailVerificationSchema = z.object({
  id: z.uuid(),
  userId: z.uuid(),
  tokenHash: z.string(),
  status: emailVerificationStatusSchema,
  createdAt: z.date(),
  expiresAt: z.date(),
});

export type EmailVerificationStatus = z.infer<typeof emailVerificationStatusSchema>;
export type EmailVerification = z.infer<typeof emailVerificationSchema>;
