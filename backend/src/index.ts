import Fastify from "fastify";
import cors from "@fastify/cors";
import rateLimit from "@fastify/rate-limit";
import { chatRoutes } from "./api/chat.js";
import { authRoutes } from "./api/auth.js";
import { startTokenCleanup } from "./api/token-cleanup.js";

async function main() {
  const app = Fastify({ logger: true });

  await app.register(rateLimit, {
    max: 100,
    timeWindow: "1 minute",
  });

  await app.register(cors, {
    origin: [
      'https://getclause.ru',
      'https://app.getclause.ru',
      /^https?:\/\/localhost(:\d+)?$/,
    ],
    credentials: true,
  });
  await app.register(authRoutes);
  await app.register(chatRoutes);

  app.get("/health", async () => {
    return { status: "ok" };
  });

  const port = Number(process.env.PORT) || 3001;
  await app.listen({ port, host: "0.0.0.0" });

  startTokenCleanup();
}

main();
