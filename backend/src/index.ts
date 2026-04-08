import Fastify from "fastify";
import cors from "@fastify/cors";
import helmet from "@fastify/helmet";
import rateLimit from "@fastify/rate-limit";
import { chatRoutes } from "./api/chat.js";
import { addinAuthRoutes } from "./api/addin-auth.js";
import { voiceRoutes } from "./api/voice.js";
import { adminRoutes } from "./api/admin.js";
import { auth } from "./auth.js";

async function main() {
  const app = Fastify({ logger: true });

  await app.register(rateLimit, {
    max: 100,
    timeWindow: "1 minute",
  });

  await app.register(helmet, {
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", "'unsafe-inline'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        imgSrc: ["'self'", "data:", "https://avatars.yandex.net", "https://*.googleusercontent.com"],
        connectSrc: ["'self'", "https://oauth.yandex.ru", "https://accounts.google.com"],
      },
    },
  });

  await app.register(cors, {
    origin: [
      'https://getclause.ru',
      'https://app.getclause.ru',
      'https://admin.getclause.ru',
      ...(process.env["NODE_ENV"] !== "production" ? [/^https?:\/\/localhost(:\d+)?$/] : []),
    ],
    credentials: true,
    exposedHeaders: ["set-auth-token"],
  });

  // Better Auth catch-all with per-endpoint rate limits
  app.route({
    method: ["GET", "POST"],
    url: "/api/auth/*",
    config: {
      rateLimit: { max: 60, timeWindow: "1 minute" },
    },
    async handler(request, reply) {
      const url = new URL(request.url, `http://${request.headers.host}`);
      const headers = new Headers();
      for (const [key, value] of Object.entries(request.headers)) {
        if (value) headers.append(key, Array.isArray(value) ? value.join(", ") : value);
      }

      const fetchRequest = new Request(url.toString(), {
        method: request.method,
        headers,
        body: request.method !== "GET" && request.method !== "HEAD"
          ? JSON.stringify(request.body)
          : undefined,
      });

      const response = await auth.handler(fetchRequest);

      reply.status(response.status);
      response.headers.forEach((value, key) => reply.header(key, value));
      const text = await response.text();
      return reply.send(text || null);
    },
  });

  await app.register(addinAuthRoutes);
  await app.register(chatRoutes);
  await app.register(voiceRoutes);
  await app.register(adminRoutes);

  app.get("/health", async () => {
    return { status: "ok" };
  });

  const port = Number(process.env.PORT) || 3001;
  await app.listen({ port, host: "0.0.0.0" });
}

main();
