import { requiredEnv } from "./env.js";

const config = Object.freeze({
  // Application configuration
  port: Number(process.env.PORT ?? 4000),
  node_env: process.env.NODE_ENV ?? "development",
  database_url: requiredEnv("DATABASE_URL"),

  // Password configuration
  bcrypt_salt_rounds: Number(process.env.BCRYPT_SALT_ROUNDS ?? 12),

  // Email configuration
  resend_api_key: requiredEnv("RESEND_API_KEY"),
  email_from: requiredEnv("EMAIL_FROM"),
  frontend_url: requiredEnv("FRONTEND_URL"),

  // Session configuration
  session_idle_timeout_ms: 24 * 60 * 60 * 1000,
  session_absolute_timeout_ms: 7 * 24 * 60 * 60 * 1000,
  session_rotation_interval_ms: 15 * 60 * 1000,
  session_previous_token_grace_ms: 5 * 1000,

  // Cookie configuration
  session_cookie_name: "session_token",
  csrf_cookie_name: "csrf_token",
  cookie_secure: false,

  // Rate limiting configuration
  register_rate_limit_window_ms: 15 * 60 * 1000,
  register_rate_limit_max_requests: 5,

  login_rate_limit_window_ms: 15 * 60 * 1000,
  login_rate_limit_max_requests: 10,

  resend_verification_rate_limit_window_ms: 15 * 60 * 1000,
  resend_verification_rate_limit_max_requests: 5,
});

export default config;