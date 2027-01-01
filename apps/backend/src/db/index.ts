import config from "../config/index.js";
import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
import * as schema from "./schema/index.js";

export const pool = new pg.Pool({ connectionString: config.database_url });

pool.on("error", () => {
  console.error("Unexpected PostgreSQL pool error.");
});

export const db = drizzle(pool, {
  schema,
});
