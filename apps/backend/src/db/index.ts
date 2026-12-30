import config from "../config/index.js";
import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
import { users } from "./schema/users.js";
import { profiles } from "./schema/profiles.js";
import { emailVerification } from "./schema/email-verification.js";
import { sessions } from "./schema/sessions.js";
import * as relations from "./schema/relations.js";

export const pool = new pg.Pool({ connectionString: config.database_url });

pool.on("error", () => {
  console.error("Unexpected PostgreSQL pool error.");
});

export const db = drizzle(pool, {
  schema: { users, profiles, emailVerification, sessions, ...relations },
});
