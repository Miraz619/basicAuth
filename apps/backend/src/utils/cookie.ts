import type { CookieOptions, Response } from "express";
import config from "../config/index.js";

const sessionCookieOptions: CookieOptions = {
  httpOnly: true,
  secure: config.cookie_secure,
  sameSite: "lax",
  path: "/",
};

const csrfCookieOptions: CookieOptions = {
  ...sessionCookieOptions,
  httpOnly: false,
};

export function setSessionCookie(
  res: Response,
  sessionToken: string,
  absoluteExpiresAt: Date,
): void {
  res.cookie(config.session_cookie_name, sessionToken, {
    ...sessionCookieOptions,
    expires: absoluteExpiresAt,
  });
}

export function setAuthCookies(
  res: Response,
  sessionToken: string,
  csrfToken: string,
  absoluteExpiresAt: Date,
): void {
  setSessionCookie(res, sessionToken, absoluteExpiresAt);
  res.cookie(config.csrf_cookie_name, csrfToken, {
    ...csrfCookieOptions,
    expires: absoluteExpiresAt,
  });
}

export function clearAuthCookies(res: Response): void {
  res.clearCookie(config.session_cookie_name, sessionCookieOptions);
  res.clearCookie(config.csrf_cookie_name, csrfCookieOptions);
}
