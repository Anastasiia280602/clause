import { FastifyInstance, FastifyRequest, FastifyReply } from "fastify";
import { sql } from "drizzle-orm";
import { getDb } from "../db/index.js";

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

function rows(result: unknown): any[] {
  return (result as any).rows ?? result as any[];
}

function num(val: unknown): number {
  return Number(val ?? 0);
}

export async function adminRoutes(app: FastifyInstance) {
  const db = getDb();

  app.addHook("onRequest", async (request, reply) => {
    if (!checkBasicAuth(request, reply)) return;
  });

  // 1. GET /api/admin/overview
  app.get("/api/admin/overview", async () => {
    const now = new Date();
    const d7 = new Date(now.getTime() - 7 * 86400000).toISOString();
    const d14 = new Date(now.getTime() - 14 * 86400000).toISOString();
    const d30 = new Date(now.getTime() - 30 * 86400000).toISOString();
    const d60 = new Date(now.getTime() - 60 * 86400000).toISOString();

    const r = await db.execute(sql`
      SELECT
        (SELECT COUNT(*) FROM "user") as total_users,
        (SELECT COUNT(DISTINCT cs.user_id) FROM chat_sessions cs
         JOIN messages m ON m.session_id = cs.id
         WHERE m.created_at >= ${d7}::timestamptz) as wau,
        (SELECT COUNT(DISTINCT cs.user_id) FROM chat_sessions cs
         JOIN messages m ON m.session_id = cs.id
         WHERE m.created_at >= ${d14}::timestamptz AND m.created_at < ${d7}::timestamptz) as wau_prev,
        (SELECT COUNT(DISTINCT cs.user_id) FROM chat_sessions cs
         JOIN messages m ON m.session_id = cs.id
         WHERE m.created_at >= ${d30}::timestamptz) as mau,
        (SELECT COUNT(DISTINCT cs.user_id) FROM chat_sessions cs
         JOIN messages m ON m.session_id = cs.id
         WHERE m.created_at >= ${d60}::timestamptz AND m.created_at < ${d30}::timestamptz) as mau_prev,
        (SELECT COUNT(*) FROM chat_sessions WHERE created_at >= ${d30}::timestamptz) as total_chats_30d,
        (SELECT COUNT(*) FROM chat_sessions WHERE created_at >= ${d60}::timestamptz AND created_at < ${d30}::timestamptz) as total_chats_prev,
        (SELECT COUNT(*) FROM messages WHERE created_at >= ${d30}::timestamptz) as total_messages_30d,
        (SELECT COUNT(*) FROM messages WHERE created_at >= ${d60}::timestamptz AND created_at < ${d30}::timestamptz) as total_messages_prev,
        (SELECT COUNT(*) FROM "user" WHERE created_at >= ${d7}::timestamptz) as new_users_7d,
        (SELECT COUNT(*) FROM "user" WHERE created_at >= ${d14}::timestamptz AND created_at < ${d7}::timestamptz) as new_users_prev
    `);

    const row = rows(r)[0];
    const totalUsers = num(row.total_users);
    const wau = num(row.wau);
    const wauPrev = num(row.wau_prev);
    const mau = num(row.mau);
    const mauPrev = num(row.mau_prev);
    const chats30 = num(row.total_chats_30d);
    const chatsPrev = num(row.total_chats_prev);
    const msgs30 = num(row.total_messages_30d);
    const msgsPrev = num(row.total_messages_prev);
    const avgMsgs = chats30 > 0 ? Math.round(msgs30 / chats30 * 10) / 10 : 0;
    const avgMsgsPrev = chatsPrev > 0 ? Math.round(msgsPrev / chatsPrev * 10) / 10 : 0;

    function delta(cur: number, prev: number): number | null {
      if (prev === 0) return cur > 0 ? 100 : null;
      return Math.round((cur - prev) / prev * 1000) / 10;
    }

    return {
      totalUsers,
      totalUsersDelta: delta(totalUsers, totalUsers - num(row.new_users_7d)),
      wau,
      wauDelta: delta(wau, wauPrev),
      mau,
      mauDelta: delta(mau, mauPrev),
      totalChats30d: chats30,
      totalChats30dDelta: delta(chats30, chatsPrev),
      totalMessages30d: msgs30,
      totalMessages30dDelta: delta(msgs30, msgsPrev),
      avgMessagesPerChat: avgMsgs,
      avgMessagesPerChatDelta: delta(avgMsgs, avgMsgsPrev),
    };
  });

  // 2. GET /api/admin/growth?period=day|week
  app.get("/api/admin/growth", async (request) => {
    const { period = "day" } = request.query as { period?: string };
    const trunc = period === "week" ? "week" : "day";
    const days = period === "week" ? 90 : 30;
    const since = new Date(Date.now() - days * 86400000).toISOString();

    const r = await db.execute(sql`
      SELECT date_trunc(${trunc}, u.created_at)::date as period,
             a.provider_id,
             COUNT(*) as count
      FROM "user" u
      LEFT JOIN account a ON a.user_id = u.id
      WHERE u.created_at >= ${since}::timestamptz
      GROUP BY period, a.provider_id
      ORDER BY period
    `);

    const data: Record<string, { date: string; credential: number; google: number; yandex: number; total: number }> = {};
    for (const row of rows(r)) {
      const key = String(row.period).slice(0, 10);
      if (!data[key]) data[key] = { date: key, credential: 0, google: 0, yandex: 0, total: 0 };
      const provider = String(row.provider_id || "credential");
      const cnt = num(row.count);
      if (provider === "google") data[key].google += cnt;
      else if (provider === "yandex") data[key].yandex += cnt;
      else data[key].credential += cnt;
      data[key].total += cnt;
    }

    return Object.values(data);
  });

  // 3. GET /api/admin/funnel
  app.get("/api/admin/funnel", async () => {
    const r = await db.execute(sql`
      SELECT
        (SELECT COUNT(*) FROM "user") as registered,
        (SELECT COUNT(*) FROM "user" WHERE email_verified = true) as email_verified,
        (SELECT COUNT(DISTINCT user_id) FROM session) as logged_in,
        (SELECT COUNT(DISTINCT user_id) FROM chat_sessions) as created_chat,
        (SELECT COUNT(DISTINCT cs.user_id) FROM chat_sessions cs JOIN messages m ON m.session_id = cs.id WHERE m.role = 'user') as sent_message,
        (SELECT COUNT(DISTINCT cs.user_id) FROM chat_sessions cs JOIN messages m ON m.session_id = cs.id WHERE m.role = 'assistant') as got_response,
        (SELECT COUNT(*) FROM (
          SELECT cs.user_id FROM messages m JOIN chat_sessions cs ON cs.id = m.session_id
          WHERE m.role = 'user' GROUP BY cs.user_id HAVING COUNT(*) >= 5
        ) sub) as sent_5_messages
    `);

    const row = rows(r)[0];
    return {
      registered: num(row.registered),
      emailVerified: num(row.email_verified),
      loggedIn: num(row.logged_in),
      createdChat: num(row.created_chat),
      sentMessage: num(row.sent_message),
      gotResponse: num(row.got_response),
      sent5Messages: num(row.sent_5_messages),
    };
  });

  // 4. GET /api/admin/retention
  app.get("/api/admin/retention", async () => {
    const r = await db.execute(sql`
      WITH user_first AS (
        SELECT user_id, MIN(m.created_at) as first_active
        FROM messages m JOIN chat_sessions cs ON cs.id = m.session_id
        GROUP BY user_id
      ),
      user_return AS (
        SELECT uf.user_id, uf.first_active,
          BOOL_OR(m.created_at >= uf.first_active + interval '1 day' AND m.created_at < uf.first_active + interval '2 days') as d1,
          BOOL_OR(m.created_at >= uf.first_active + interval '7 days' AND m.created_at < uf.first_active + interval '8 days') as d7,
          BOOL_OR(m.created_at >= uf.first_active + interval '30 days' AND m.created_at < uf.first_active + interval '31 days') as d30
        FROM user_first uf
        JOIN chat_sessions cs ON cs.user_id = uf.user_id
        JOIN messages m ON m.session_id = cs.id
        GROUP BY uf.user_id, uf.first_active
      )
      SELECT
        COUNT(*) as total,
        COUNT(*) FILTER (WHERE d1) as d1,
        COUNT(*) FILTER (WHERE d7) as d7,
        COUNT(*) FILTER (WHERE d30) as d30
      FROM user_return
      WHERE first_active < NOW() - interval '1 day'
    `);

    const row = rows(r)[0];
    const total = num(row.total);
    return {
      d1: total > 0 ? Math.round(num(row.d1) / total * 1000) / 10 : 0,
      d7: total > 0 ? Math.round(num(row.d7) / total * 1000) / 10 : 0,
      d30: total > 0 ? Math.round(num(row.d30) / total * 1000) / 10 : 0,
      totalCohort: total,
    };
  });

  // 5. GET /api/admin/engagement
  app.get("/api/admin/engagement", async () => {
    const since = new Date(Date.now() - 30 * 86400000).toISOString();

    const r = await db.execute(sql`
      SELECT d.day::date as day,
        COALESCE(e.dau, 0) as dau,
        COALESCE(e.messages, 0) as messages,
        COALESCE(e.active_chats, 0) as active_chats,
        COALESCE(n.new_users, 0) as new_users
      FROM generate_series(
        ${since}::timestamptz::date,
        CURRENT_DATE,
        '1 day'::interval
      ) d(day)
      LEFT JOIN LATERAL (
        SELECT
          COUNT(DISTINCT cs.user_id) as dau,
          COUNT(m.id) as messages,
          COUNT(DISTINCT cs.id) as active_chats
        FROM messages m
        JOIN chat_sessions cs ON cs.id = m.session_id
        WHERE m.created_at >= d.day AND m.created_at < d.day + interval '1 day'
      ) e ON true
      LEFT JOIN LATERAL (
        SELECT COUNT(*) as new_users FROM "user"
        WHERE created_at >= d.day AND created_at < d.day + interval '1 day'
      ) n ON true
      ORDER BY day
    `);

    return rows(r).map((row: any) => ({
      day: String(row.day).slice(0, 10),
      dau: num(row.dau),
      messages: num(row.messages),
      activeChats: num(row.active_chats),
      newUsers: num(row.new_users),
    }));
  });

  // 6. GET /api/admin/features
  app.get("/api/admin/features", async () => {
    const r = await db.execute(sql`
      SELECT
        (SELECT COUNT(*) FROM chat_sessions) as total_chats,
        (SELECT COUNT(*) FROM chat_sessions WHERE document_title IS NOT NULL AND document_title != '') as with_document,
        (SELECT COUNT(*) FROM messages WHERE role = 'assistant') as total_assistant,
        (SELECT COUNT(*) FROM messages WHERE role = 'assistant' AND tools_used IS NOT NULL) as with_tools
    `);

    const row = rows(r)[0];
    const totalChats = num(row.total_chats);
    const totalAssistant = num(row.total_assistant);

    const providers = await db.execute(sql`
      SELECT provider_id, COUNT(*) as count FROM account GROUP BY provider_id
    `);

    const authProviders: Record<string, number> = {};
    for (const p of rows(providers)) {
      authProviders[String(p.provider_id || "credential")] = num(p.count);
    }

    return {
      documentUploadRate: totalChats > 0 ? Math.round(num(row.with_document) / totalChats * 1000) / 10 : 0,
      toolUsageRate: totalAssistant > 0 ? Math.round(num(row.with_tools) / totalAssistant * 1000) / 10 : 0,
      authProviders,
    };
  });

  // 7. GET /api/admin/users
  app.get("/api/admin/users", async () => {
    const top = await db.execute(sql`
      SELECT u.name, u.email,
        COUNT(m.id) as messages,
        COUNT(DISTINCT cs.id) as chats,
        MAX(m.created_at) as last_active
      FROM "user" u
      JOIN chat_sessions cs ON cs.user_id = u.id
      JOIN messages m ON m.session_id = cs.id AND m.role = 'user'
      GROUP BY u.id, u.name, u.email
      ORDER BY messages DESC
      LIMIT 20
    `);

    const inactive = await db.execute(sql`
      SELECT COUNT(*) as count FROM "user" u
      WHERE NOT EXISTS (SELECT 1 FROM chat_sessions cs WHERE cs.user_id = u.id)
    `);

    return {
      top: rows(top).map((r: any) => ({
        name: r.name,
        email: r.email,
        messages: num(r.messages),
        chats: num(r.chats),
        lastActive: r.last_active,
      })),
      inactiveCount: num(rows(inactive)[0]?.count),
    };
  });

  // 8. GET /api/admin/content
  app.get("/api/admin/content", async () => {
    const r = await db.execute(sql`
      SELECT
        (SELECT ROUND(AVG(LENGTH(content))) FROM messages WHERE role = 'user') as avg_user_len,
        (SELECT ROUND(AVG(LENGTH(content))) FROM messages WHERE role = 'assistant') as avg_assistant_len
    `);

    const byHour = await db.execute(sql`
      SELECT EXTRACT(HOUR FROM created_at) as hour, COUNT(*) as count
      FROM messages WHERE role = 'user'
      GROUP BY hour ORDER BY hour
    `);

    const byDow = await db.execute(sql`
      SELECT EXTRACT(DOW FROM created_at) as dow, COUNT(*) as count
      FROM messages WHERE role = 'user'
      GROUP BY dow ORDER BY dow
    `);

    const row = rows(r)[0];
    return {
      avgUserMessageLength: num(row.avg_user_len),
      avgAssistantResponseLength: num(row.avg_assistant_len),
      activityByHour: rows(byHour).map((r: any) => ({ hour: num(r.hour), count: num(r.count) })),
      activityByDayOfWeek: rows(byDow).map((r: any) => ({ dow: num(r.dow), count: num(r.count) })),
    };
  });
}
