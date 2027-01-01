import type { ErrorRequestHandler } from "express";
import { DrizzleQueryError } from "drizzle-orm/errors";
import type { IErrorResponse } from "schemas-types/types/error-response";
import { AppError } from "../errors/AppError.js";
import { isRequestValidationError } from "../utils/validateRequest.js";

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

    if (originalError && typeof originalError === "object" && "code" in originalError && originalError.code === "23505") {
      statusCode = 409;
      response.message = "Resource already exists";
    }
  }

  if (statusCode >= 500) {
    // Only fixed categories and HTTP status are logged; never error/request contents.
    console.error("Request failed:", { category, statusCode });
  }

  res.status(statusCode).json(response);
};
