import { z } from "zod";

export const profileSchema = z.object({
  userId: z.uuid(),
  name: z.string().max(100),
  bio: z.string().max(500).nullable(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export type Profile = z.infer<typeof profileSchema>;
