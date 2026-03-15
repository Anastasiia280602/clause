import { lt } from "drizzle-orm";
import { getDb } from "../db/index.js";
import { refreshTokens, authSessions } from "../db/schema.js";

async function cleanupExpiredTokens() {
  const db = getDb();
  const now = new Date();

  // Delete expired refresh tokens
  await db.delete(refreshTokens).where(lt(refreshTokens.expiresAt, now));

  // Delete expired auth sessions (older than 10 minutes)
  const tenMinAgo = new Date(now.getTime() - 10 * 60 * 1000);
  await db.delete(authSessions).where(lt(authSessions.createdAt, tenMinAgo));
}

export function startTokenCleanup() {
  cleanupExpiredTokens().catch(console.error);
  setInterval(() => cleanupExpiredTokens().catch(console.error), 60 * 60 * 1000);
}
