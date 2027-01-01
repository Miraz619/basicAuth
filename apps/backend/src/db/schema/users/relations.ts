import { relations } from "drizzle-orm";
import { users } from "./users.js";
import { profiles } from "./profiles.js";
import { emailVerification } from "./email-verification.js";
import { sessions } from "./sessions.js";

export const usersRelations = relations(users, ({ one, many }) => ({
  profile: one(profiles),
  emailVerification: one(emailVerification),
  sessions: many(sessions),
}));

export const profilesRelations = relations(profiles, ({ one }) => ({
  user: one(users, { fields: [profiles.userId], references: [users.id] }),
}));

export const emailVerificationRelations = relations(emailVerification, ({ one }) => ({
  user: one(users, { fields: [emailVerification.userId], references: [users.id] }),
}));

export const sessionsRelations = relations(sessions, ({ one }) => ({
  user: one(users, { fields: [sessions.userId], references: [users.id] }),
}));
