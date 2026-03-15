import { FastifyRequest, FastifyReply } from "fastify";
import jwt from "jsonwebtoken";

declare module "fastify" {
  interface FastifyRequest {
    user?: { userId: string; email: string };
  }
}

export async function authMiddleware(request: FastifyRequest, reply: FastifyReply) {
  const auth = request.headers.authorization;
  if (!auth?.startsWith("Bearer ")) {
    return reply.status(401).send({ error: "Требуется авторизация" });
  }
  const token = auth.slice(7);
  try {
    const payload = jwt.verify(token, process.env["JWT_SECRET"]!) as { userId: string; email: string };
    request.user = payload;
  } catch {
    return reply.status(401).send({ error: "Невалидный или истёкший токен" });
  }
}
