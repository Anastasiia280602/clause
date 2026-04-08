import type { FastifyInstance } from "fastify";
import { randomUUID } from "node:crypto";
import { fromNodeHeaders } from "better-auth/node";
import { auth } from "../auth.js";

/**
 * Кастомные эндпоинты для OAuth в Word Add-in.
 *
 * Флоу:
 * 1. Add-in вызывает POST /api/addin-auth/init → получает sessionCode + authUrl
 * 2. Add-in открывает authUrl в системном браузере
 * 3. Пользователь проходит OAuth в браузере
 * 4. Callback-страница вызывает POST /api/addin-auth/complete с sessionCode
 * 5. Add-in polling'ом GET /api/addin-auth/poll → получает bearer token
 */

interface PendingAuth {
  provider: string;
  bearerToken: string | null;
  createdAt: number;
}

// In-memory store (достаточно для single-instance сервера)
// TODO: перенести в Redis для multi-instance
const pendingAuths = new Map<string, PendingAuth>();

// Очистка просроченных сессий (старше 5 минут)
setInterval(() => {
  const fiveMinAgo = Date.now() - 5 * 60 * 1000;
  for (const [code, data] of pendingAuths) {
    if (data.createdAt < fiveMinAgo) {
      pendingAuths.delete(code);
    }
  }
}, 60_000);

export async function addinAuthRoutes(app: FastifyInstance) {
  // Инициализация OAuth сессии для add-in
  app.post<{ Body: { provider: string } }>("/api/addin-auth/init", async (request, reply) => {
    const { provider } = request.body ?? {};
    if (!provider || !["google", "yandex"].includes(provider)) {
      return reply.status(400).send({ error: "Неверный провайдер" });
    }

    const sessionCode = randomUUID();
    pendingAuths.set(sessionCode, {
      provider,
      bearerToken: null,
      createdAt: Date.now(),
    });

    const baseUrl = process.env["BASE_URL"] || "http://localhost:3001";
    // Открываем промежуточную страницу, которая сделает POST к sign-in/social.
    // Прямой GET к sign-in/social возвращает JSON (не редирект) — браузер не идёт к OAuth-провайдеру.
    const authUrl = `${baseUrl}/api/addin-auth/start?provider=${provider}&code=${sessionCode}`;

    return reply.send({ sessionCode, authUrl });
  });

  // Промежуточная страница — делает POST к sign-in/social из контекста системного браузера,
  // чтобы Better Auth корректно сохранил state-cookie и перенаправил к OAuth-провайдеру.
  app.get<{ Querystring: { provider?: string; code?: string } }>("/api/addin-auth/start", async (request, reply) => {
    const { provider, code } = request.query;
    if (!provider || !code || !pendingAuths.has(code)) {
      return reply.status(400).type("text/html").send("<h1>Ошибка</h1><p>Сессия не найдена или истекла.</p>");
    }

    const baseUrl = process.env["BASE_URL"] || "http://localhost:3001";
    const callbackUrl = `${baseUrl}/api/addin-auth/callback?code=${code}`;

    return reply.type("text/html").send(`<!DOCTYPE html>
<html lang="ru">
<head>
  <meta charset="UTF-8">
  <title>Авторизация Clause...</title>
  <style>body{font-family:-apple-system,sans-serif;display:flex;align-items:center;justify-content:center;min-height:100vh;margin:0;background:#fafaf8;color:#1a1a1a}p{font-size:16px;color:#666}</style>
</head>
<body>
  <p>Переходим к авторизации&hellip;</p>
  <script>
    (async function() {
      try {
        const res = await fetch('/api/auth/sign-in/social', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ provider: ${JSON.stringify(provider)}, callbackURL: ${JSON.stringify(callbackUrl)} }),
          credentials: 'include'
        });
        const data = await res.json();
        const url = data.url || data.redirect;
        if (url) {
          window.location.href = url;
        } else {
          document.querySelector('p').textContent = 'Ошибка: не удалось получить ссылку для авторизации.';
        }
      } catch (e) {
        document.querySelector('p').textContent = 'Ошибка соединения: ' + e.message;
      }
    })();
  </script>
</body>
</html>`);
  });

  // Callback после OAuth — рендерит страницу "Успешно"
  // Better Auth уже создал сессию и установил cookie к этому моменту
  app.get<{ Querystring: { code?: string } }>("/api/addin-auth/callback", async (request, reply) => {
    const { code } = request.query;
    if (!code || !pendingAuths.has(code)) {
      return reply.status(400).type("text/html").send("<h1>Ошибка авторизации</h1><p>Сессия не найдена или истекла.</p>");
    }

    // Получаем сессию из cookie (Better Auth установил её в OAuth callback)
    const session = await auth.api.getSession({
      headers: fromNodeHeaders(request.headers),
    });

    if (!session) {
      return reply.status(401).type("text/html").send("<h1>Ошибка авторизации</h1><p>Не удалось получить сессию.</p>");
    }

    // Сохраняем bearer token для polling
    const pending = pendingAuths.get(code)!;
    pending.bearerToken = session.session.token;

    // Страница "Авторизация успешна"
    return reply.type("text/html").send(`<!DOCTYPE html>
<html lang="ru">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Clause — Авторизация</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; display: flex; justify-content: center; align-items: center; min-height: 100vh; background: #fafaf8; color: #1a1a1a; }
    .container { text-align: center; max-width: 400px; padding: 40px 24px; }
    .check { width: 64px; height: 64px; background: #e8f5e9; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 24px; }
    .check svg { width: 32px; height: 32px; color: #2e7d32; }
    h1 { font-size: 24px; font-weight: 600; margin-bottom: 8px; }
    p { color: #666; margin-bottom: 24px; line-height: 1.5; }
    .btn { display: inline-block; padding: 12px 32px; background: #1a1a1a; color: #fff; border: none; border-radius: 8px; font-size: 16px; cursor: pointer; text-decoration: none; }
    .btn:hover { background: #333; }
    .close-note { margin-top: 16px; font-size: 13px; color: #999; }
  </style>
</head>
<body>
  <div class="container">
    <div class="check">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
    </div>
    <h1>Авторизация успешна</h1>
    <p>Вы можете вернуться в Word и продолжить работу.</p>
    <a href="ms-word:" class="btn">Вернуться в Word</a>
    <p class="close-note">Или просто закройте эту вкладку</p>
  </div>
</body>
</html>`);
  });

  // Polling — add-in проверяет готовность
  app.get<{ Querystring: { code?: string } }>("/api/addin-auth/poll", async (request, reply) => {
    const { code } = request.query;
    if (!code) {
      return reply.status(400).send({ error: "Код сессии не указан" });
    }

    const pending = pendingAuths.get(code);
    if (!pending) {
      return reply.status(404).send({ error: "Сессия не найдена или истекла" });
    }

    if (pending.bearerToken) {
      // Одноразовый — удаляем после получения
      const token = pending.bearerToken;
      pendingAuths.delete(code);
      return reply.send({ status: "completed", token });
    }

    return reply.send({ status: "pending" });
  });
}
