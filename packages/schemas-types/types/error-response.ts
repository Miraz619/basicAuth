import { z } from "zod";

export const errorResponseSchema = z.object({
  success: z.literal(false),
  message: z.string(),
  errors: z.array(
    z.object({
      field: z.string(),
      message: z.string(),
    }),
  ).optional(),
});

export type IErrorResponse = z.infer<typeof errorResponseSchema>;
