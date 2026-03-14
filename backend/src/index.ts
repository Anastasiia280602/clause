import Fastify from "fastify";
import cors from "@fastify/cors";
import { chatRoutes } from "./api/chat.js";

async function main() {
  const app = Fastify({ logger: true });

  await app.register(cors);
  await app.register(chatRoutes);

  app.get("/health", async () => {
    return { status: "ok" };
  });

  const port = Number(process.env.PORT) || 3001;
  await app.listen({ port, host: "0.0.0.0" });
}

main();
