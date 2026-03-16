import { FastifyInstance, FastifyRequest, FastifyReply } from "fastify";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { randomUUID } from "node:crypto";
import { eq, and, desc } from "drizzle-orm";
import { getDb } from "../db/index.js";
import { users, refreshTokens, authSessions, verificationCodes } from "../db/schema.js";
import { sendVerificationCode } from "../services/email.js";
import { authMiddleware } from "./middleware/auth.js";

// ── Helpers ──────────────────────────────────────────────────────────────────

function generateVerificationCode(): string {
  return Math.floor(1000 + Math.random() * 9000).toString();
}

function getJwtSecret(): string {
  const secret = process.env["JWT_SECRET"];
  if (!secret) throw new Error("JWT_SECRET environment variable is required");
  return secret;
}

function generateAccessToken(userId: string, email: string): string {
  return jwt.sign({ userId, email }, getJwtSecret(), { expiresIn: "1h" });
}

async function generateRefreshToken(userId: string): Promise<string> {
  const token = randomUUID();
  const tokenHash = await bcrypt.hash(token, 10);
  const expiresAt = new Date(Date.now() + 90 * 24 * 60 * 60 * 1000); // 90 days

  await getDb().insert(refreshTokens).values({
    userId,
    tokenHash,
    expiresAt,
  });

  return token;
}

function callbackHtml(accessToken: string, refreshToken: string): string {
  return `<!DOCTYPE html>
<html><head><meta charset="utf-8"></head>
<body>
<p style="font-family:sans-serif;text-align:center;margin-top:40vh;">Авторизация успешна. Окно закроется автоматически.</p>
<script>
  var msg = JSON.stringify({ type: 'auth', accessToken: '${accessToken}', refreshToken: '${refreshToken}' });
  // Office Dialog API
  if (typeof Office !== 'undefined' && Office.context && Office.context.ui) {
    Office.context.ui.messageParent(msg);
  }
  // Popup opened by window.open — postMessage to opener
  if (window.opener) {
    var origin = window.location.hostname === 'localhost' ? '*' : 'https://app.getclause.ru';
    window.opener.postMessage(JSON.parse(msg), origin);
    window.close();
  } else {
    // Direct browser flow (no opener) — store tokens and redirect
    try {
      localStorage.setItem('clause-access-token', '${accessToken}');
      localStorage.setItem('clause-refresh-token', '${refreshToken}');
    } catch(e) {}
    window.location.href = '/';
  }
</script>
<script src="https://appsforoffice.microsoft.com/lib/1/hosted/office.js"></script>
</body></html>`;
}

interface OAuthUserInfo {
  providerId: string;
  email: string;
  name: string | null;
  avatarUrl: string | null;
}

async function findOrCreateUser(provider: "yandex" | "google", info: OAuthUserInfo) {
  const db = getDb();

  // Try to find by provider + providerId
  const [existing] = await db
    .select()
    .from(users)
    .where(and(eq(users.provider, provider), eq(users.providerId, info.providerId)))
    .limit(1);

  if (existing) return existing;

  // Check if user with same email exists (registered via different provider)
  const [byEmail] = await db
    .select()
    .from(users)
    .where(eq(users.email, info.email))
    .limit(1);

  if (byEmail) {
    // Link OAuth to existing account
    const [updated] = await db
      .update(users)
      .set({
        provider,
        providerId: info.providerId,
        name: info.name || byEmail.name,
        avatarUrl: info.avatarUrl || byEmail.avatarUrl,
        emailVerified: true, // OAuth email is verified
      })
      .where(eq(users.id, byEmail.id))
      .returning();
    return updated;
  }

  // Create new user
  const [newUser] = await db
    .insert(users)
    .values({
      email: info.email,
      name: info.name,
      avatarUrl: info.avatarUrl,
      provider,
      providerId: info.providerId,
      emailVerified: true, // OAuth email is verified
    })
    .returning();

  return newUser;
}

async function handleOAuthCallback(provider: "yandex" | "google", info: OAuthUserInfo, state: string | undefined, reply: FastifyReply) {
  const user = await findOrCreateUser(provider, info);
  const accessToken = generateAccessToken(user.id, user.email);
  const refreshToken = await generateRefreshToken(user.id);

  if (state) {
    // openBrowserWindow flow — update session and show success page
    const db = getDb();
    await db.update(authSessions).set({
      status: "completed",
      accessToken,
      refreshToken,
    }).where(eq(authSessions.id, state));

    return reply.type("text/html; charset=utf-8").send(`<!DOCTYPE html>
<html><head><meta charset="utf-8">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Lora:wght@600&family=Inter:wght@400&display=swap" rel="stylesheet">
<style>
  body { font-family: 'Inter', sans-serif; display: flex; align-items: center; justify-content: center; height: 100vh; margin: 0; background: #FAF7F2; color: #1A1A17; }
  .card { text-align: center; max-width: 360px; padding: 48px 32px; }
  svg { display: block; margin: 0 auto; }
  h2 { font-family: 'Lora', serif; font-size: 24px; margin-bottom: 12px; font-weight: 600; }
  p { color: #737370; font-size: 15px; line-height: 1.5; }
</style>
</head>
<body>
  <div class="card">
    <svg width="64" height="74" viewBox="0 0 244 282" style="margin-bottom:8px;"><path d="M 208 28 L 206 28 L 202 32 L 200 36 L 196 43 L 195 45 L 191 55 L 190 58 L 188 60 L 186 61 L 183 61 L 179 65 L 174 76 L 174 79 L 172 81 L 170 86 L 167 94 L 166 100 L 162 108 L 161 111 L 161 115 L 159 121 L 150 147 L 149 155 L 148 158 L 146 161 L 146 165 L 143 171 L 142 177 L 140 182 L 136 191 L 132 198 L 128 203 L 128 206 L 127 208 L 119 223 L 116 228 L 114 230 L 114 231 L 113 232 L 111 233 L 105 233 L 101 230 L 97 226 L 95 223 L 93 220 L 89 212 L 84 204 L 76 195 L 75 192 L 66 184 L 62 181 L 59 179 L 57 178 L 51 178 L 49 179 L 45 183 L 43 183 L 41 185 L 41 187 L 42 189 L 44 192 L 48 197 L 52 202 L 58 207 L 59 208 L 60 211 L 69 221 L 90 242 L 97 248 L 100 249 L 103 252 L 109 259 L 112 261 L 116 262 L 121 262 L 126 261 L 130 260 L 132 259 L 135 257 L 138 254 L 138 253 L 142 249 L 143 247 L 145 242 L 147 237 L 151 226 L 152 219 L 155 209 L 157 206 L 157 202 L 159 199 L 160 195 L 160 190 L 163 183 L 164 181 L 167 177 L 168 175 L 169 170 L 172 166 L 172 164 L 173 162 L 176 158 L 177 153 L 180 149 L 181 145 L 183 143 L 184 141 L 185 136 L 188 130 L 193 122 L 194 117 L 197 110 L 201 101 L 202 99 L 203 97 L 205 95 L 206 93 L 211 82 L 212 77 L 219 64 L 220 58 L 223 53 L 224 49 L 224 40 L 222 36 L 221 36 L 219 33 L 218 32 L 214 29 L 210 27 Z" fill="#3A032D"/></svg>
    <h2>Авторизация успешна</h2>
    <p>Окно закроется автоматически.</p>
    <script>
      // Try to close the window — the polling in the app will pick up the tokens.
      // If window.close() is blocked by browser, redirect to landing after a delay.
      try { window.close(); } catch(e) {}
      setTimeout(function(){ window.location.href = 'https://getclause.ru'; }, 3000);
    </script>
  </div>
</body></html>`);
  }

  reply.type("text/html").send(callbackHtml(accessToken, refreshToken));
}

// ── Yandex OAuth ─────────────────────────────────────────────────────────────

async function yandexExchangeCode(code: string): Promise<OAuthUserInfo> {
  const clientId = process.env["YANDEX_CLIENT_ID"]!;
  const clientSecret = process.env["YANDEX_CLIENT_SECRET"]!;

  const tokenRes = await fetch("https://oauth.yandex.ru/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "authorization_code",
      code,
      client_id: clientId,
      client_secret: clientSecret,
    }),
  });

  if (!tokenRes.ok) {
    throw new Error(`Yandex token exchange failed: ${await tokenRes.text()}`);
  }

  const tokenData = (await tokenRes.json()) as { access_token: string };

  const userRes = await fetch("https://login.yandex.ru/info?format=json", {
    headers: { Authorization: `OAuth ${tokenData.access_token}` },
  });

  if (!userRes.ok) {
    throw new Error(`Yandex user info failed: ${await userRes.text()}`);
  }

  const userInfo = (await userRes.json()) as {
    id: string;
    default_email: string;
    display_name: string;
    real_name: string;
    first_name: string;
    last_name: string;
    default_avatar_id: string;
  };

  return {
    providerId: userInfo.id,
    email: userInfo.default_email,
    name: userInfo.real_name || `${userInfo.first_name || ""} ${userInfo.last_name || ""}`.trim() || userInfo.display_name || null,
    avatarUrl: userInfo.default_avatar_id
      ? `https://avatars.yandex.net/get-yapic/${userInfo.default_avatar_id}/islands-200`
      : null,
  };
}

// ── Google OAuth ─────────────────────────────────────────────────────────────

async function googleExchangeCode(code: string): Promise<OAuthUserInfo> {
  const clientId = process.env["GOOGLE_CLIENT_ID"]!;
  const clientSecret = process.env["GOOGLE_CLIENT_SECRET"]!;
  const redirectUri = process.env["GOOGLE_REDIRECT_URI"]!;

  const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "authorization_code",
      code,
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: redirectUri,
    }),
  });

  if (!tokenRes.ok) {
    throw new Error(`Google token exchange failed: ${await tokenRes.text()}`);
  }

  const tokenData = (await tokenRes.json()) as { access_token: string };

  const userRes = await fetch("https://www.googleapis.com/oauth2/v2/userinfo", {
    headers: { Authorization: `Bearer ${tokenData.access_token}` },
  });

  if (!userRes.ok) {
    throw new Error(`Google user info failed: ${await userRes.text()}`);
  }

  const userInfo = (await userRes.json()) as {
    id: string;
    email: string;
    name: string;
    picture: string;
  };

  return {
    providerId: userInfo.id,
    email: userInfo.email,
    name: userInfo.name || null,
    avatarUrl: userInfo.picture || null,
  };
}

// ── Plugin ───────────────────────────────────────────────────────────────────

export async function authRoutes(app: FastifyInstance) {
  // POST /api/auth/register — email + password + name
  app.post<{ Body: { email: string; password: string; name?: string; newsletterConsent?: boolean } }>(
    "/api/auth/register",
    { config: { rateLimit: { max: 3, timeWindow: "1 minute" } } },
    async (request, reply) => {
      const { email, password, name, newsletterConsent } = request.body ?? {};
      if (!email?.trim() || !password) {
        return reply.status(400).send({ error: "Email и пароль обязательны" });
      }
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        return reply.status(400).send({ error: "Некорректный формат email" });
      }
      if (password.length < 8) {
        return reply.status(400).send({ error: "Пароль должен быть не менее 8 символов" });
      }

      const db = getDb();
      const [existing] = await db.select().from(users).where(eq(users.email, email.toLowerCase().trim())).limit(1);
      if (existing) {
        return reply.status(409).send({ error: "Этот email уже зарегистрирован. Войдите." });
      }

      const passwordHash = await bcrypt.hash(password, 10);
      const [user] = await db.insert(users).values({
        email: email.toLowerCase().trim(),
        name: name || null,
        passwordHash,
        provider: "email",
        providerId: email.toLowerCase().trim(),
        newsletterConsent: newsletterConsent ?? true,
      }).returning();

      const accessToken = generateAccessToken(user.id, user.email);
      const refreshToken = await generateRefreshToken(user.id);

      // Send verification code
      const code = generateVerificationCode();
      await db.insert(verificationCodes).values({
        email: user.email,
        code,
        expiresAt: new Date(Date.now() + 10 * 60 * 1000),
      });

      try {
        await sendVerificationCode(user.email, code);
      } catch (err) {
        request.log.error(err, "Failed to send verification email");
      }

      return reply.status(201).send({ accessToken, refreshToken, user: { id: user.id, email: user.email, name: user.name }, requiresVerification: true });
    },
  );

  // POST /api/auth/login — email + password
  app.post<{ Body: { email: string; password: string } }>(
    "/api/auth/login",
    { config: { rateLimit: { max: 5, timeWindow: "1 minute" } } },
    async (request, reply) => {
      const { email, password } = request.body ?? {};
      if (!email?.trim() || !password) {
        return reply.status(400).send({ error: "Email и пароль обязательны" });
      }

      const db = getDb();
      const [user] = await db.select().from(users).where(eq(users.email, email.toLowerCase().trim())).limit(1);
      if (!user || !user.passwordHash) {
        return reply.status(401).send({ error: "Неверный email или пароль" });
      }

      const valid = await bcrypt.compare(password, user.passwordHash);
      if (!valid) {
        return reply.status(401).send({ error: "Неверный email или пароль" });
      }

      const accessToken = generateAccessToken(user.id, user.email);
      const refreshToken = await generateRefreshToken(user.id);
      return reply.send({ accessToken, refreshToken, user: { id: user.id, email: user.email, name: user.name } });
    },
  );

  // POST /api/auth/verify — verify email with 4-digit code
  app.post<{ Body: { code: string } }>(
    "/api/auth/verify",
    { preHandler: authMiddleware },
    async (request, reply) => {
      const { code } = request.body ?? {};
      if (!code) {
        return reply.status(400).send({ error: "Код обязателен" });
      }

      const { userId } = request.user!;
      const db = getDb();

      const [user] = await db.select().from(users).where(eq(users.id, userId)).limit(1);
      if (!user) {
        return reply.status(404).send({ error: "Пользователь не найден" });
      }

      const [record] = await db
        .select()
        .from(verificationCodes)
        .where(and(eq(verificationCodes.email, user.email), eq(verificationCodes.code, code)))
        .orderBy(desc(verificationCodes.createdAt))
        .limit(1);

      if (!record) {
        return reply.status(400).send({ error: "Неверный код" });
      }

      if (record.expiresAt < new Date()) {
        return reply.status(400).send({ error: "Код истёк. Запросите новый" });
      }

      // Mark email as verified
      await db.update(users).set({ emailVerified: true }).where(eq(users.id, userId));
      // Delete all codes for this email
      await db.delete(verificationCodes).where(eq(verificationCodes.email, user.email));

      return reply.send({ ok: true });
    },
  );

  // POST /api/auth/resend-code — resend verification code
  app.post(
    "/api/auth/resend-code",
    { preHandler: authMiddleware, config: { rateLimit: { max: 3, timeWindow: "1 minute" } } },
    async (request: FastifyRequest, reply: FastifyReply) => {
      const { userId } = request.user!;
      const db = getDb();

      const [user] = await db.select().from(users).where(eq(users.id, userId)).limit(1);
      if (!user) {
        return reply.status(404).send({ error: "Пользователь не найден" });
      }

      // Rate limit: check last code
      const [lastCode] = await db
        .select()
        .from(verificationCodes)
        .where(eq(verificationCodes.email, user.email))
        .orderBy(desc(verificationCodes.createdAt))
        .limit(1);

      if (lastCode && Date.now() - lastCode.createdAt.getTime() < 60 * 1000) {
        return reply.status(429).send({ error: "Подождите минуту перед повторной отправкой" });
      }

      // Delete old codes
      await db.delete(verificationCodes).where(eq(verificationCodes.email, user.email));

      // Generate and send new code
      const code = generateVerificationCode();
      await db.insert(verificationCodes).values({
        email: user.email,
        code,
        expiresAt: new Date(Date.now() + 10 * 60 * 1000),
      });

      try {
        await sendVerificationCode(user.email, code);
      } catch (err) {
        request.log.error(err, "Failed to send verification email");
        return reply.status(500).send({ error: "Не удалось отправить код" });
      }

      return reply.send({ ok: true });
    },
  );

  // POST /api/auth/init — create pending auth session for openBrowserWindow flow
  app.post<{ Body: { provider: string } }>("/api/auth/init", async (request, reply) => {
    const { provider } = request.body;
    if (provider !== "yandex" && provider !== "google") {
      return reply.status(400).send({ error: "Invalid provider" });
    }

    const db = getDb();
    const sessionId = crypto.randomUUID();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 min expiry

    await db.insert(authSessions).values({
      id: sessionId,
      provider,
      expiresAt,
    });

    let authUrl: string;
    if (provider === "yandex") {
      const clientId = process.env["YANDEX_CLIENT_ID"];
      const redirectUri = process.env["YANDEX_REDIRECT_URI"];
      authUrl = `https://oauth.yandex.ru/authorize?response_type=code&client_id=${clientId}&redirect_uri=${encodeURIComponent(redirectUri!)}&state=${sessionId}`;
    } else {
      const clientId = process.env["GOOGLE_CLIENT_ID"];
      const redirectUri = process.env["GOOGLE_REDIRECT_URI"];
      authUrl = `https://accounts.google.com/o/oauth2/v2/auth?response_type=code&client_id=${clientId}&redirect_uri=${encodeURIComponent(redirectUri!)}&scope=${encodeURIComponent("email profile")}&state=${sessionId}`;
    }

    return reply.send({ sessionId, authUrl });
  });

  // GET /api/auth/status/:sessionId — poll for auth completion
  app.get<{ Params: { sessionId: string } }>("/api/auth/status/:sessionId", async (request, reply) => {
    const { sessionId } = request.params;
    const db = getDb();

    const [session] = await db.select().from(authSessions).where(eq(authSessions.id, sessionId)).limit(1);

    if (!session) return reply.status(404).send({ status: "not_found" });
    if (session.expiresAt < new Date()) return reply.send({ status: "expired" });
    if (session.status === "pending") return reply.send({ status: "pending" });

    return reply.send({
      status: "completed",
      accessToken: session.accessToken,
      refreshToken: session.refreshToken,
    });
  });

  // GET /api/auth/yandex — redirect to Yandex OAuth
  app.get("/api/auth/yandex", async (_request: FastifyRequest, reply: FastifyReply) => {
    const clientId = process.env["YANDEX_CLIENT_ID"];
    const redirectUri = process.env["YANDEX_REDIRECT_URI"];
    const url = `https://oauth.yandex.ru/authorize?response_type=code&client_id=${clientId}&redirect_uri=${encodeURIComponent(redirectUri!)}`;
    return reply.redirect(url);
  });

  // GET /api/auth/yandex/callback
  app.get<{ Querystring: { code: string; state?: string } }>(
    "/api/auth/yandex/callback",
    async (request, reply) => {
      const { code, state } = request.query;
      if (!code) {
        return reply.status(400).send({ error: "Отсутствует код авторизации" });
      }
      try {
        const info = await yandexExchangeCode(code);
        await handleOAuthCallback("yandex", info, state, reply);
      } catch (err) {
        request.log.error(err, "Yandex OAuth error");
        return reply.status(500).send({ error: "Ошибка авторизации через Яндекс" });
      }
    },
  );

  // GET /api/auth/google — redirect to Google OAuth
  app.get("/api/auth/google", async (_request: FastifyRequest, reply: FastifyReply) => {
    const clientId = process.env["GOOGLE_CLIENT_ID"];
    const redirectUri = process.env["GOOGLE_REDIRECT_URI"];
    const url = `https://accounts.google.com/o/oauth2/v2/auth?response_type=code&client_id=${clientId}&redirect_uri=${encodeURIComponent(redirectUri!)}&scope=${encodeURIComponent("email profile")}`;
    return reply.redirect(url);
  });

  // GET /api/auth/google/callback
  app.get<{ Querystring: { code: string; state?: string } }>(
    "/api/auth/google/callback",
    async (request, reply) => {
      const { code, state } = request.query;
      if (!code) {
        return reply.status(400).send({ error: "Отсутствует код авторизации" });
      }
      try {
        const info = await googleExchangeCode(code);
        await handleOAuthCallback("google", info, state, reply);
      } catch (err) {
        request.log.error(err, "Google OAuth error");
        return reply.status(500).send({ error: "Ошибка авторизации через Google" });
      }
    },
  );

  // POST /api/auth/refresh
  app.post<{ Body: { refreshToken: string; accessToken: string } }>(
    "/api/auth/refresh",
    { config: { rateLimit: { max: 10, timeWindow: "1 minute" } } },
    async (request, reply) => {
      const { refreshToken, accessToken } = request.body ?? {};
      if (!refreshToken || !accessToken) {
        return reply.status(400).send({ error: "Refresh token и access token обязательны" });
      }

      // Decode expired access token to get userId (ignore expiration)
      let userId: string;
      try {
        const payload = jwt.verify(accessToken, getJwtSecret(), { ignoreExpiration: true, algorithms: ["HS256"] }) as { userId: string };
        userId = payload.userId;
      } catch {
        return reply.status(401).send({ error: "Невалидный access token" });
      }

      const db = getDb();
      // Only load tokens for this specific user
      const userTokens = await db
        .select()
        .from(refreshTokens)
        .innerJoin(users, eq(refreshTokens.userId, users.id))
        .where(eq(refreshTokens.userId, userId));

      // Find matching token
      for (const row of userTokens) {
        const isMatch = await bcrypt.compare(refreshToken, row.refresh_tokens.tokenHash);
        if (!isMatch) continue;

        // Check expiry
        if (row.refresh_tokens.expiresAt < new Date()) {
          await db.delete(refreshTokens).where(eq(refreshTokens.id, row.refresh_tokens.id));
          return reply.status(401).send({ error: "Refresh token истёк" });
        }

        // Delete old token
        await db.delete(refreshTokens).where(eq(refreshTokens.id, row.refresh_tokens.id));

        // Issue new tokens
        const newAccessToken = generateAccessToken(row.users.id, row.users.email);
        const newRefreshToken = await generateRefreshToken(row.users.id);

        return reply.send({ accessToken: newAccessToken, refreshToken: newRefreshToken });
      }

      return reply.status(401).send({ error: "Невалидный refresh token" });
    },
  );

  // POST /api/auth/logout
  app.post<{ Body: { refreshToken: string; accessToken: string } }>(
    "/api/auth/logout",
    async (request, reply) => {
      const { refreshToken, accessToken } = request.body ?? {};
      if (!refreshToken) {
        return reply.status(400).send({ error: "Refresh token обязателен" });
      }

      // Scope token lookup by userId if accessToken provided
      let userId: string | undefined;
      if (accessToken) {
        try {
          const payload = jwt.verify(accessToken, getJwtSecret(), { ignoreExpiration: true, algorithms: ["HS256"] }) as { userId: string };
          userId = payload.userId;
        } catch {
          // Proceed without scoping
        }
      }

      const db = getDb();
      const query = userId
        ? db.select().from(refreshTokens).where(eq(refreshTokens.userId, userId))
        : db.select().from(refreshTokens);
      const tokens = await query;

      for (const row of tokens) {
        const isMatch = await bcrypt.compare(refreshToken, row.tokenHash);
        if (isMatch) {
          await db.delete(refreshTokens).where(eq(refreshTokens.id, row.id));
          break;
        }
      }

      return reply.send({ ok: true });
    },
  );

  // GET /api/auth/me — current user info
  app.get(
    "/api/auth/me",
    { preHandler: authMiddleware },
    async (request: FastifyRequest, reply: FastifyReply) => {
      const { userId } = request.user!;
      const db = getDb();

      const [user] = await db
        .select()
        .from(users)
        .where(eq(users.id, userId))
        .limit(1);

      if (!user) {
        return reply.status(404).send({ error: "Пользователь не найден" });
      }

      return reply.send({
        id: user.id,
        email: user.email,
        name: user.name,
        avatarUrl: user.avatarUrl,
        provider: user.provider,
        emailVerified: user.emailVerified,
        newsletterConsent: user.newsletterConsent,
        createdAt: user.createdAt,
      });
    },
  );
}
