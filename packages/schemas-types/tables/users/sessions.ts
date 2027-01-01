import { z } from "zod";

export const sessionSchema = z.object({
  id: z.uuid(),
  userId: z.uuid(),
  currentTokenHash: z.string(),
  previousTokenHash: z.string().nullable(),
  previousTokenValidUntil: z.date().nullable(),
  createdAt: z.date(),
  lastActivityAt: z.date(),
  idleExpiresAt: z.date(),
  absoluteExpiresAt: z.date(),
  csrfTokenHash: z.string(),
  lastRotatedAt: z.date(),
  revokedAt: z.date().nullable(),
});

export type Session = z.infer<typeof sessionSchema>;
