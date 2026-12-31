import { timingSafeEqual } from "node:crypto";
import { and, eq, gt, isNull, or, sql } from "drizzle-orm";
import config from "../config/index.js";
import { db } from "../db/index.js";
import { sessions } from "../db/schema/sessions.js";
import { AppError } from "../errors/AppError.js";
import { generateToken, hashToken } from "../utils/token.js";

export type CreatedSession = {
  sessionId: string;
  sessionToken: string;
  csrfToken: string;
  absoluteExpiresAt: Date;
};

export type ValidatedSession = {
  session: typeof sessions.$inferSelect;
  tokenMatch: "current" | "previous";
};

export type UpdatedSessionActivity = Pick<
  typeof sessions.$inferSelect,
  "lastActivityAt" | "idleExpiresAt" | "absoluteExpiresAt"
>;

export type RotatedSession = Pick<CreatedSession, "sessionToken" | "absoluteExpiresAt">;

export async function createSession(userId: string): Promise<CreatedSession> {
  const sessionToken = generateToken();
  const csrfToken = generateToken();
  const currentTokenHash = hashToken(sessionToken);
  const csrfTokenHash = hashToken(csrfToken);
  const now = new Date();
  const idleExpiresAt = new Date(now.getTime() + config.session_idle_timeout_ms);
  const absoluteExpiresAt = new Date(now.getTime() + config.session_absolute_timeout_ms);

  const [session] = await db.insert(sessions).values({
    userId,
    currentTokenHash,
    csrfTokenHash,
    createdAt: now,
    lastActivityAt: now,
    lastRotatedAt: now,
    idleExpiresAt,
    absoluteExpiresAt,
  }).returning({ id: sessions.id });

  if (!session) {
    throw new AppError(503, "Unable to create session. Please try again later.");
  }

  return { sessionId: session.id, sessionToken, csrfToken, absoluteExpiresAt };
}

export async function validateSession(sessionToken: string): Promise<ValidatedSession> {
  const invalidSessionMessage = "You are not signed in.";

  if (typeof sessionToken !== "string" || !/^[A-Za-z0-9_-]{43}$/.test(sessionToken)) {
    throw new AppError(401, invalidSessionMessage);
  }

  const tokenHash = hashToken(sessionToken);
  const [session] = await db.select().from(sessions).where(or(
    eq(sessions.currentTokenHash, tokenHash),
    eq(sessions.previousTokenHash, tokenHash),
  )).limit(1);
  const now = Date.now();

  if (
    !session ||
    session.revokedAt !== null ||
    !(session.idleExpiresAt.getTime() > now) ||
    !(session.absoluteExpiresAt.getTime() > now)
  ) {
    throw new AppError(401, invalidSessionMessage);
  }

  if (session.currentTokenHash === tokenHash) {
    return { session, tokenMatch: "current" };
  }

  if (!session.previousTokenValidUntil || !(session.previousTokenValidUntil.getTime() > now)) {
    throw new AppError(401, invalidSessionMessage);
  }

  return { session, tokenMatch: "previous" };
}



export async function updateSessionActivity(sessionId: string): Promise<UpdatedSessionActivity> {
  return db.transaction(async (tx) => {
    const [session] = await tx.select({ id: sessions.id }).from(sessions)
      .where(eq(sessions.id, sessionId)).for("update");

    if (!session) {
      throw new AppError(401, "You are not signed in.");
    }

    // Start the update's clock after acquiring the row lock, not at transaction start.
    const now = sql<Date>`statement_timestamp()`;
    const [activity] = await tx.update(sessions).set({
      lastActivityAt: sql<Date>`greatest(${sessions.lastActivityAt}, ${now})`,
      idleExpiresAt: sql<Date>`least(
        ${sessions.absoluteExpiresAt},
        greatest(${sessions.idleExpiresAt}, ${now} + ${config.session_idle_timeout_ms} * interval '1 millisecond')
      )`,
    }).where(and(
      eq(sessions.id, sessionId),
      isNull(sessions.revokedAt),
      gt(sessions.idleExpiresAt, now),
      gt(sessions.absoluteExpiresAt, now),
    )).returning({
      lastActivityAt: sessions.lastActivityAt,
      idleExpiresAt: sessions.idleExpiresAt,
      absoluteExpiresAt: sessions.absoluteExpiresAt,
    });

    if (!activity) {
      throw new AppError(401, "You are not signed in.");
    }

    return activity;
  });
}

export function validateCsrfToken(
  csrfCookie: unknown,
  csrfHeader: unknown,
  csrfTokenHash: string,
): void {
  if (typeof csrfTokenHash !== "string" || csrfTokenHash.length !== 64 || !/^[a-f0-9]{64}$/i.test(csrfTokenHash)) {
    throw new Error("Invalid stored CSRF token hash.");
  }

  const invalidCsrfMessage = "Invalid or missing CSRF token.";
  const tokenPattern = /^[A-Za-z0-9_-]{43}$/;

  if (
    typeof csrfCookie !== "string" || csrfCookie.length !== 43 || !tokenPattern.test(csrfCookie) ||
    typeof csrfHeader !== "string" || csrfHeader.length !== 43 || !tokenPattern.test(csrfHeader)
  ) {
    throw new AppError(403, invalidCsrfMessage);
  }

  const cookieBuffer = Buffer.from(csrfCookie, "utf8");
  const headerBuffer = Buffer.from(csrfHeader, "utf8");

  if (cookieBuffer.length !== headerBuffer.length || !timingSafeEqual(cookieBuffer, headerBuffer)) {
    throw new AppError(403, invalidCsrfMessage);
  }

  const submittedHashBuffer = Buffer.from(hashToken(csrfHeader), "hex");
  const storedHashBuffer = Buffer.from(csrfTokenHash, "hex");

  if (
    submittedHashBuffer.length !== storedHashBuffer.length ||
    !timingSafeEqual(submittedHashBuffer, storedHashBuffer)
  ) {
    throw new AppError(403, invalidCsrfMessage);
  }
}

export async function rotateSessionIfNeeded(
  sessionId: string,
  sessionToken: string,
): Promise<RotatedSession | null> {
  const invalidSessionMessage = "You are not signed in.";

  if (
    typeof sessionToken !== "string" || sessionToken.length !== 43 ||
    !/^[A-Za-z0-9_-]{43}$/.test(sessionToken)
  ) {
    throw new AppError(401, invalidSessionMessage);
  }

  // The transaction promise resolves only after COMMIT succeeds.
  return db.transaction(async (tx) => {
    const [session] = await tx.select().from(sessions)
      .where(eq(sessions.id, sessionId)).for("update");

    if (!session) {
      throw new AppError(401, invalidSessionMessage);
    }

    const { rows: [{ now: timestamp }] } = await tx.execute<{ now: string }>(sql`select clock_timestamp() as now`);
    const now = new Date(timestamp);
    const nowMs = now.getTime();

    if (
      session.revokedAt !== null ||
      !(session.idleExpiresAt.getTime() > nowMs) ||
      !(session.absoluteExpiresAt.getTime() > nowMs)
    ) {
      throw new AppError(401, invalidSessionMessage);
    }

    const tokenHash = hashToken(sessionToken);

    if (session.currentTokenHash !== tokenHash) {
      if (
        session.previousTokenHash === tokenHash &&
        session.previousTokenValidUntil && session.previousTokenValidUntil.getTime() > nowMs
      ) {
        return null;
      }

      throw new AppError(401, invalidSessionMessage);
    }

    if (nowMs - session.lastRotatedAt.getTime() < config.session_rotation_interval_ms) {
      return null;
    }

    const newSessionToken = generateToken();
    const [rotated] = await tx.update(sessions).set({
      previousTokenHash: session.currentTokenHash,
      previousTokenValidUntil: new Date(nowMs + config.session_previous_token_grace_ms),
      currentTokenHash: hashToken(newSessionToken),
      lastRotatedAt: now,
    }).where(eq(sessions.id, sessionId)).returning({
      absoluteExpiresAt: sessions.absoluteExpiresAt,
    });

    if (!rotated) {
      throw new AppError(503, "Unable to rotate session. Please try again later.");
    }

    return { sessionToken: newSessionToken, absoluteExpiresAt: rotated.absoluteExpiresAt };
  });
}

export async function revokeSession(sessionId: string): Promise<void> {
  await db.update(sessions).set({
    revokedAt: sql<Date>`statement_timestamp()`,
  }).where(and(
    eq(sessions.id, sessionId),
    isNull(sessions.revokedAt),
  ));
}

export async function revokeAllSessions(userId: string): Promise<void> {
  await db.update(sessions).set({
    revokedAt: sql<Date>`statement_timestamp()`,
  }).where(and(
    eq(sessions.userId, userId),
    isNull(sessions.revokedAt),
  ));
}
