import { eq, or, sql } from "drizzle-orm";
import { db } from "../../../db/index.js";
import { sessions } from "../../../db/schema/index.js";
import type { SessionTransaction } from "../commands/session.commands.js";

type Session = typeof sessions.$inferSelect;

export async function findSessionByTokenHash(tokenHash: string): Promise<Session | undefined> {
  const [session] = await db.select().from(sessions).where(or(
    eq(sessions.currentTokenHash, tokenHash),
    eq(sessions.previousTokenHash, tokenHash),
  )).limit(1);
  return session;
}

export async function lockSessionById(tx: SessionTransaction, sessionId: string): Promise<Pick<Session, "id"> | undefined> {
  const [session] = await tx.select({ id: sessions.id }).from(sessions)
    .where(eq(sessions.id, sessionId)).for("update");
  return session;
}

export async function findSessionByIdForUpdate(tx: SessionTransaction, sessionId: string): Promise<Session | undefined> {
  const [session] = await tx.select().from(sessions)
    .where(eq(sessions.id, sessionId)).for("update");
  return session;
}

export async function getDatabaseTime(tx: SessionTransaction): Promise<Date> {
  const { rows: [{ now }] } = await tx.execute<{ now: string }>(sql`select clock_timestamp() as now`);
  return new Date(now);
}
