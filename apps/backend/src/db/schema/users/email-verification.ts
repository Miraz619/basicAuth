import { pgEnum, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { users } from "./users.js";

export const emailVerificationStatus = pgEnum("email_verification_status", ["valid", "failed"]);

export const emailVerification = pgTable("email_verification", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id").notNull().unique().references(() => users.id),
  tokenHash: text("token_hash").notNull().unique(),
  status: emailVerificationStatus("status").notNull().default("valid"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
});
