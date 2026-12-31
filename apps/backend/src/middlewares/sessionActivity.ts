import type { RequestHandler } from "express";
import config from "../config/index.js";
import { AppError } from "../errors/AppError.js";
import { rotateSessionIfNeeded, updateSessionActivity } from "../services/session.service.js";
import { setSessionCookie } from "../utils/cookie.js";

export function manageSession({ trackActivity }: { trackActivity: boolean }): RequestHandler {
  return async (req, res, next) => {
    const auth = req.auth;
    const sessionToken: unknown = req.cookies?.[config.session_cookie_name];

    if (!auth || typeof sessionToken !== "string" || !sessionToken) {
      throw new AppError(401, "You are not signed in.");
    }

    if (trackActivity) {
      await updateSessionActivity(auth.sessionId);
    }

    const rotated = await rotateSessionIfNeeded(auth.sessionId, sessionToken);

    if (rotated) {
      setSessionCookie(res, rotated.sessionToken, rotated.absoluteExpiresAt);
    }

    next();
  };
}
