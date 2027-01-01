import { z } from "zod";

export const userSchema = z.object({
  id: z.uuid(),
  email: z.string().max(254),
  passHash: z.string(),
  isEmailVerified: z.boolean(),
  emailVerifiedAt: z.date().nullable(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export type User = z.infer<typeof userSchema>;
