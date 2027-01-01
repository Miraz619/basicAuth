import { rateLimit, type RateLimitRequestHandler } from "express-rate-limit";
import config from "../config/index.js";
import { AppError } from "../errors/AppError.js";

export function createRateLimiter({ windowMs, limit }: {
  windowMs: number;
  limit: number;
}): RateLimitRequestHandler {
  return rateLimit({
    windowMs,
    limit,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    handler: (_req, _res, next) => {
      next(new AppError(429, "Too many requests. Please try again later."));
    },
  });
}

export const registerLimiter = createRateLimiter({
  windowMs: config.register_rate_limit_window_ms,
  limit: config.register_rate_limit_max_requests,
});

export const loginLimiter = createRateLimiter({
  windowMs: config.login_rate_limit_window_ms,
  limit: config.login_rate_limit_max_requests,
});

export const resendVerificationLimiter = createRateLimiter({
  windowMs: config.resend_verification_rate_limit_window_ms,
  limit: config.resend_verification_rate_limit_max_requests,
});
