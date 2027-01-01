import type { ErrorRequestHandler } from "express";
import { DrizzleQueryError } from "drizzle-orm/errors";
import type { IErrorResponse } from "schemas-types/types/error-response";
import { AppError } from "../errors/AppError.js";
import { isRequestValidationError } from "../utils/validateRequest.js";

const temporaryDatabaseErrorCodes = new Set([
  // PostgreSQL connection failures and unavailable database resources.
  "08000", "08001", "08003", "08004", "08006", "08007",
  "53000", "53100", "53200", "53300", "53400",
  // Retryable transactions, lock timeouts, cancellation and database shutdown.
  "40001", "40P01", "55P03", "57014", "57P01", "57P02", "57P03",
  // Connection failures reported by Node.js rather than PostgreSQL.
  "ECONNREFUSED", "ECONNRESET", "ETIMEDOUT", "EPIPE",
  "ENETUNREACH", "EHOSTUNREACH", "ENOTFOUND", "EAI_AGAIN",
]);

export const globalErrorHandler: ErrorRequestHandler = (error: unknown, _req, res, next) => {
  if (res.headersSent) {
    return next(error);
  }

  let statusCode = 500;
  let category = "unexpected_error";
  const response: IErrorResponse = {
    success: false,
    message: "Internal server error",
  };

  if (
    error instanceof AppError &&
    Number.isInteger(error.statusCode) &&
    error.statusCode >= 400 &&
    error.statusCode <= 599
  ) {
    statusCode = error.statusCode;
    response.message = error.message;
    category = "application_error";
  } else if (isRequestValidationError(error)) {
    statusCode = 400;
    response.message = "Validation failed.";
    response.errors = error.issues.map((issue) => ({
      field: issue.path.map(String).join("."),
      message: issue.message,
    }));
  } else if (
    error instanceof SyntaxError &&
    "type" in error && error.type === "entity.parse.failed" &&
    "status" in error && error.status === 400
  ) {
    statusCode = 400;
    response.message = "Malformed JSON request";
  } else {
    const originalError = error instanceof DrizzleQueryError ? error.cause : error;

    if (
      originalError && typeof originalError === "object" &&
      "code" in originalError && typeof originalError.code === "string"
    ) {
      if (originalError.code === "23505") {
        statusCode = 409;
        response.message = "Resource already exists";
      } else if (temporaryDatabaseErrorCodes.has(originalError.code)) {
        statusCode = 503;
        response.message = "Service temporarily unavailable. Please try again later.";
        category = "database_unavailable";
      }
    }
  }

  if (statusCode >= 500) {
    // Only fixed categories and HTTP status are logged; never error/request contents.
    console.error("Request failed:", { category, statusCode });
  }

  res.status(statusCode).json(response);
};
