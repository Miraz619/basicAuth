import type { RequestHandler } from "express";
import config from "../config/index.js";
import { AppError } from "../errors/AppError.js";
import { validateSession } from "../services/session.service.js";

export const authenticate: RequestHandler = async (req, _res, next) => {
  const sessionToken: unknown = req.cookies?.[config.session_cookie_name];

  if (typeof sessionToken !== "string") {
    throw new AppError(401, "You are not signed in.");
  }

  const { session } = await validateSession(sessionToken);
  req.auth = {
    userId: session.userId,
    sessionId: session.id,
    csrfTokenHash: session.csrfTokenHash,
  };

  next();
};
