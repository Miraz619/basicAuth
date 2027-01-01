import { and, eq, type SQL } from "drizzle-orm";
import type { PgUpdateSetSource } from "drizzle-orm/pg-core";
import { db } from "../../../db/index.js";
import { sessions } from "../../../db/schema/index.js";

type Session = typeof sessions.$inferSelect;
export type SessionTransaction = Parameters<Parameters<typeof db.transaction>[0]>[0];

export function withSessionTransaction<T>(operation: (tx: SessionTransaction) => Promise<T>): Promise<T> {
  return db.transaction(operation);
}

export async function insertSession(values: typeof sessions.$inferInsert): Promise<Pick<Session, "id"> | undefined> {
  const [session] = await db.insert(sessions).values(values).returning({ id: sessions.id });
  return session;
}

export async function updateActivity(
  tx: SessionTransaction,
  sessionId: string,
  values: Required<Pick<PgUpdateSetSource<typeof sessions>, "lastActivityAt" | "idleExpiresAt">>,
  condition: SQL | undefined,
): Promise<Pick<Session, "lastActivityAt" | "idleExpiresAt" | "absoluteExpiresAt"> | undefined> {
  const [activity] = await tx.update(sessions).set(values).where(and(
    eq(sessions.id, sessionId),
    condition,
  )).returning({
    lastActivityAt: sessions.lastActivityAt,
    idleExpiresAt: sessions.idleExpiresAt,
    absoluteExpiresAt: sessions.absoluteExpiresAt,
  });
  return activity;
}

export async function updateRotation(
  tx: SessionTransaction,
  sessionId: string,
  values: Required<Pick<typeof sessions.$inferInsert,
    "previousTokenHash" | "previousTokenValidUntil" | "currentTokenHash" | "lastRotatedAt">>,
): Promise<Pick<Session, "absoluteExpiresAt"> | undefined> {
  const [rotated] = await tx.update(sessions).set(values)
    .where(eq(sessions.id, sessionId)).returning({
      absoluteExpiresAt: sessions.absoluteExpiresAt,
    });
  return rotated;
}

export async function updateSessionRevocation(sessionId: string, revokedAt: SQL<Date>, condition: SQL): Promise<void> {
  await db.update(sessions).set({ revokedAt }).where(and(
    eq(sessions.id, sessionId),
    condition,
  ));
}

export async function updateUserSessionsRevocation(userId: string, revokedAt: SQL<Date>, condition: SQL): Promise<void> {
  await db.update(sessions).set({ revokedAt }).where(and(
    eq(sessions.userId, userId),
    condition,
  ));
}
