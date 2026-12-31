import "dotenv/config";
import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
import { users } from "./schema/users.js";
import { profiles } from "./schema/profiles.js";
import { emailVerification } from "./schema/email-verification.js";
import { sessions } from "./schema/sessions.js";
import * as relations from "./schema/relations.js";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL is required. Configure the backend environment before starting.");
}

export const pool = new pg.Pool({ connectionString });

pool.on("error", (error) => {
  console.error("Unexpected PostgreSQL pool error:", error.message);
});

export const db = drizzle(pool, {
  schema: { users, profiles, emailVerification, sessions, ...relations },
});
