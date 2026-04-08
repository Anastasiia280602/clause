import type { FastifyInstance } from "fastify";
import multipart from "@fastify/multipart";
import { openai } from "../agent/openai.js";
import { authMiddleware } from "./middleware/auth.js";

export async function voiceRoutes(app: FastifyInstance) {
  app.addHook("preHandler", authMiddleware);

  await app.register(multipart, {
    limits: {
      fileSize: 25 * 1024 * 1024, // 25 MB (Whisper limit)
    },
  });

  app.post("/api/voice/transcribe", async (request, reply) => {
    const file = await request.file();

    if (!file || file.fieldname !== "audio") {
      return reply.status(400).send({ error: "Поле 'audio' обязательно" });
    }

    const buffer = await file.toBuffer();

    const transcription = await openai.audio.transcriptions.create({
      file: new File([new Uint8Array(buffer)], file.filename || "audio.webm", {
        type: file.mimetype,
      }),
      model: "whisper-1",
      language: "ru",
    });

    return { text: transcription.text };
  });
}
