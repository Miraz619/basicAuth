import { z } from "zod";

// Only errors from this request-input boundary qualify for a client validation response.
const requestValidationErrors = new WeakSet<z.ZodError>();

export function validateRequest<T extends z.ZodType>(schema: T, input: unknown): z.output<T> {
  const result = schema.safeParse(input);

  if (!result.success) {
    requestValidationErrors.add(result.error);
    throw result.error;
  }

  return result.data;
}

export function isRequestValidationError(error: unknown): error is z.ZodError {
  return error instanceof z.ZodError && requestValidationErrors.has(error);
}
