import { FastifyInstance, FastifyRequest, FastifyReply } from "fastify";
import { sql, eq, gte, count, countDistinct } from "drizzle-orm";
import { getDb } from "../db/index.js";
import { user, chatSessions, messages } from "../db/schema.js";

const ADMIN_USER = "admin@getclause.ru";
const ADMIN_PASS = "Clause2026!";

function checkBasicAuth(request: FastifyRequest, reply: FastifyReply): boolean {
  const auth = request.headers.authorization;
  if (!auth?.startsWith("Basic ")) {
    reply.status(401).header("WWW-Authenticate", 'Basic realm="Admin"').send({ error: "Unauthorized" });
    return false;
  }
  const decoded = Buffer.from(auth.slice(6), "base64").toString();
  const [u, p] = decoded.split(":");
  if (u !== ADMIN_USER || p !== ADMIN_PASS) {
    reply.status(401).header("WWW-Authenticate", 'Basic realm="Admin"').send({ error: "Unauthorized" });
    return false;
  }
  return true;
}

export async function adminRoutes(app: FastifyInstance) {
  const db = getDb();

  app.addHook("onRequest", async (request, reply) => {
    if (!checkBasicAuth(request, reply)) return;
  });

  // GET /api/admin/stats
  app.get("/api/admin/stats", async () => {
    const now = new Date();
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

    const [totalUsers] = await db.select({ count: count() }).from(user);
    const [newUsers7d] = await db.select({ count: count() }).from(user).where(gte(user.createdAt, sevenDaysAgo));
    const [totalSessions] = await db.select({ count: count() }).from(chatSessions);
    const [totalMessages] = await db.select({ count: count() }).from(messages);
    const [messages7d] = await db.select({ count: count() }).from(messages).where(gte(messages.createdAt, sevenDaysAgo));

    const avgMessages = totalUsers!.count > 0
      ? Math.round(totalMessages!.count / totalUsers!.count * 10) / 10
      : 0;

    return {
      totalUsers: totalUsers!.count,
      newUsers7d: newUsers7d!.count,
      totalSessions: totalSessions!.count,
      totalMessages: totalMessages!.count,
      messages7d: messages7d!.count,
      avgMessagesPerUser: avgMessages,
    };
  });

  // GET /api/admin/funnel
  app.get("/api/admin/funnel", async () => {
    const [totalUsers] = await db.select({ count: count() }).from(user);
    const [verified] = await db.select({ count: count() }).from(user).where(eq(user.emailVerified, true));

    const [withSession] = await db.execute(sql`
      SELECT COUNT(DISTINCT cs.user_id) as count
      FROM chat_sessions cs
    `);

    const [with5msgs] = await db.execute(sql`
      SELECT COUNT(*) as count FROM (
        SELECT cs.user_id
        FROM messages m
        JOIN chat_sessions cs ON cs.id = m.session_id
        WHERE m.role = 'user'
        GROUP BY cs.user_id
        HAVING COUNT(*) >= 5
      ) sub
    `);

    return {
      registered: totalUsers!.count,
      verified: verified!.count,
      withSession: Number((withSession as any).rows?.[0]?.count ?? (withSession as any).count ?? 0),
      with5Messages: Number((with5msgs as any).rows?.[0]?.count ?? (with5msgs as any).count ?? 0),
    };
  });

  // GET /api/admin/daily
  app.get("/api/admin/daily", async () => {
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();

    const newUsersDaily = await db.execute(sql`
      SELECT date_trunc('day', created_at)::date as day,
             COUNT(*) as count
      FROM "user"
      WHERE created_at >= ${thirtyDaysAgo}::timestamptz
      GROUP BY day ORDER BY day
    `);

    const messagesDaily = await db.execute(sql`
      SELECT date_trunc('day', m.created_at)::date as day,
             COUNT(*) as messages,
             COUNT(DISTINCT cs.user_id) as active_users
      FROM messages m
      JOIN chat_sessions cs ON cs.id = m.session_id
      WHERE m.created_at >= ${thirtyDaysAgo}::timestamptz AND m.role = 'user'
      GROUP BY day ORDER BY day
    `);

    const rows = (newUsersDaily as any).rows ?? newUsersDaily;
    const msgRows = (messagesDaily as any).rows ?? messagesDaily;

    // Merge into 30-day array
    const days: Record<string, { newUsers: number; messages: number; activeUsers: number }> = {};
    for (let i = 0; i < 30; i++) {
      const d = new Date(Date.now() - (29 - i) * 24 * 60 * 60 * 1000);
      const key = d.toISOString().slice(0, 10);
      days[key] = { newUsers: 0, messages: 0, activeUsers: 0 };
    }

    for (const r of rows) {
      const key = String(r.day).slice(0, 10);
      if (days[key]) days[key].newUsers = Number(r.count);
    }
    for (const r of msgRows) {
      const key = String(r.day).slice(0, 10);
      if (days[key]) {
        days[key].messages = Number(r.messages);
        days[key].activeUsers = Number(r.active_users);
      }
    }

    return Object.entries(days).map(([day, data]) => ({ day, ...data }));
  });

  // GET /api/admin/top-users
  app.get("/api/admin/top-users", async () => {
    const result = await db.execute(sql`
      SELECT u.id, u.name, u.email, u.created_at,
             COUNT(m.id) as message_count,
             COUNT(DISTINCT cs.id) as session_count
      FROM "user" u
      LEFT JOIN chat_sessions cs ON cs.user_id = u.id
      LEFT JOIN messages m ON m.session_id = cs.id AND m.role = 'user'
      GROUP BY u.id, u.name, u.email, u.created_at
      ORDER BY message_count DESC
      LIMIT 10
    `);

    const rows = (result as any).rows ?? result;
    return rows.map((r: any) => ({
      id: r.id,
      name: r.name,
      email: r.email,
      createdAt: r.created_at,
      messageCount: Number(r.message_count),
      sessionCount: Number(r.session_count),
    }));
  });
}
