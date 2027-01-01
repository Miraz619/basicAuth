import { requiredEnv } from "./env.js";

const config = Object.freeze({
  port: Number(process.env.PORT ?? 4000),
  node_env: process.env.NODE_ENV ?? "development",
  database_url: requiredEnv("DATABASE_URL"),
  bcrypt_salt_rounds: Number(process.env.BCRYPT_SALT_ROUNDS ?? 12),
  resend_api_key: requiredEnv("RESEND_API_KEY"),
  email_from: requiredEnv("EMAIL_FROM"),
  frontend_url: requiredEnv("FRONTEND_URL"),
});

export default config;