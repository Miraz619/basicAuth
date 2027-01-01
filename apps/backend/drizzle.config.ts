import { defineConfig } from "drizzle-kit";
import { requiredEnv } from "./src/config/env.js";

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/db/schema/index.ts",
  out: "./drizzle",
  dbCredentials: {
    url: requiredEnv("DATABASE_URL"),
  },
  strict: true,
});
