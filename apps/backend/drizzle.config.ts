import { defineConfig } from "drizzle-kit";
import { databaseEnvironmentSchema, parseEnvironment } from "./src/config/env.js";

const environment = parseEnvironment(databaseEnvironmentSchema);

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/db/schema/*.ts",
  out: "./drizzle",
  dbCredentials: { url: environment.DATABASE_URL },
  strict: true,
});
