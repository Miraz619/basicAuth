import type { RequestHandler } from "express";
import config from "../config/index.js";
import { AppError } from "../errors/AppError.js";
import { validateCsrfToken } from "../services/session.service.js";

const safeMethods = new Set(["GET", "HEAD", "OPTIONS"]);

export const validateCsrf: RequestHandler = (req, _res, next) => {
  if (!req.auth) {
    throw new AppError(401, "You are not signed in.");
  }

  if (!safeMethods.has(req.method)) {
    validateCsrfToken(
      req.cookies?.[config.csrf_cookie_name],
      req.get("X-CSRF-Token"),
      req.auth.csrfTokenHash,
    );
  }

  next();
};
