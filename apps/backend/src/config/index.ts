import { z } from "zod";
import { databaseEnvironmentSchema, parseEnvironment } from "./env.js";

const environmentSchema = databaseEnvironmentSchema.extend({
  PORT: z.coerce.number().int().min(1).max(65535).default(4000),
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  BCRYPT_SALT_ROUNDS: z.coerce.number().int().min(4).max(31).default(12),
  RESEND_API_KEY: z.string().trim().regex(/^re_[A-Za-z0-9_-]+$/),
  EMAIL_FROM: z.email(),
  FRONTEND_URL: z.url({ protocol: /^https?$/ }),
});

const environment = parseEnvironment(environmentSchema);

const config = Object.freeze({
  port: environment.PORT,
  node_env: environment.NODE_ENV,
  database_url: environment.DATABASE_URL,
  bcrypt_salt_rounds: environment.BCRYPT_SALT_ROUNDS,
  resend_api_key: environment.RESEND_API_KEY,
  email_from: environment.EMAIL_FROM,
  frontend_url: environment.FRONTEND_URL,
});

export default config;
