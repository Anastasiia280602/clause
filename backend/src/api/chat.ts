import { FastifyInstance, FastifyRequest, FastifyReply } from "fastify";
import multipart from "@fastify/multipart";
import mammoth from "mammoth";
import { randomUUID } from "node:crypto";
import { eq, asc } from "drizzle-orm";
import { getDb } from "../db/index.js";
import { chatSessions, messages } from "../db/schema.js";
import { handleMessage, type ChatMessage } from "../agent/agent.js";
import { authMiddleware } from "./middleware/auth.js";

// ── Types ────────────────────────────────────────────────────────────────────

interface CreateSessionResponse {
  sessionId: string;
  documentTitle: string;
  pageCount: number;
}

interface SendMessageBody {
  content: string;
}

interface SessionParams {
  sessionId: string;
}

// ── Helpers ──────────────────────────────────────────────────────────────────

const CHARS_PER_PAGE = 3000;
const MAX_PAGES = 100;

function estimatePageCount(text: string): number {
  return Math.max(1, Math.ceil(text.length / CHARS_PER_PAGE));
}

function extractTitle(markdown: string, fallbackFilename: string): string {
  const headingMatch = markdown.match(/^#+\s+(.+)$/m);
  if (headingMatch) {
    return headingMatch[1].trim();
  }
  return fallbackFilename.replace(/\.docx$/i, "");
}

// ── Plugin ───────────────────────────────────────────────────────────────────

export async function chatRoutes(app: FastifyInstance) {
  app.addHook("preHandler", authMiddleware);

  await app.register(multipart, {
    limits: {
      fileSize: 50 * 1024 * 1024, // 50 MB
    },
  });

  // POST /api/sessions — upload .docx or send plain text, create session
  app.post("/api/sessions", async (request: FastifyRequest, reply: FastifyReply) => {
    let documentText: string | null = null;
    let filename = "document";

    const contentType = request.headers["content-type"] ?? "";

    if (contentType.includes("application/json")) {
      const body = request.body as { text?: string; title?: string };
      const text = body.text?.trim();
      documentText = text || null; // null = режим без документа
      filename = body.title || "без документа";
    } else {
      // Multipart .docx upload
      const file = await request.file();

      if (!file) {
        return reply.status(400).send({ error: "Файл не прикреплён." });
      }

      filename = file.filename;
      if (!filename.toLowerCase().endsWith(".docx")) {
        return reply
          .status(400)
          .send({ error: "Неверный формат файла. Поддерживается только .docx." });
      }

      const buffer = await file.toBuffer();
      const result = await (mammoth as unknown as { convertToMarkdown: typeof mammoth.convertToHtml }).convertToMarkdown({ buffer });
      documentText = result.value.trim();
    }

    if (documentText !== null && !documentText) {
      return reply.status(400).send({ error: "Документ пуст." });
    }

    const pageCount = documentText ? estimatePageCount(documentText) : 0;
    if (pageCount > MAX_PAGES) {
      return reply
        .status(400)
        .send({ error: "Документ слишком большой. Максимум — 100 страниц." });
    }

    const sessionId = randomUUID();
    const documentTitle = documentText ? extractTitle(documentText, filename) : filename;

    await getDb().insert(chatSessions).values({
      id: sessionId,
      userId: request.user.id,
      documentText,
      documentTitle,
    });

    const response: CreateSessionResponse = { sessionId, documentTitle, pageCount };
    return reply.status(201).send(response);
  });

  // POST /api/sessions/:sessionId/messages — send message, get SSE stream
  app.post<{ Params: SessionParams; Body: SendMessageBody }>(
    "/api/sessions/:sessionId/messages",
    async (request, reply) => {
      const { sessionId } = request.params;
      const { content } = request.body ?? {};

      if (!content || !content.trim()) {
        return reply.status(400).send({ error: "Сообщение не может быть пустым." });
      }

      // Load session from DB
      const [session] = await getDb()
        .select()
        .from(chatSessions)
        .where(eq(chatSessions.id, sessionId))
        .limit(1);

      if (!session) {
        return reply.status(404).send({ error: "Сессия не найдена." });
      }

      if (session.userId !== request.user.id) {
        return reply.status(403).send({ error: "Нет доступа к этой сессии." });
      }

      // Load chat history from DB
      const dbMessages = await getDb()
        .select()
        .from(messages)
        .where(eq(messages.sessionId, sessionId))
        .orderBy(asc(messages.createdAt));

      const chatHistory: ChatMessage[] = dbMessages.map((m) => ({
        role: m.role,
        content: m.content,
      }));

      // Save user message to DB
      const userContent = content.trim();
      await getDb().insert(messages).values({
        sessionId,
        role: "user",
        content: userContent,
      });

      // Set up SSE with CORS headers (writeHead bypasses Fastify CORS plugin)
      const allowedOrigins = ['https://getclause.ru', 'https://app.getclause.ru'];
      const requestOrigin = request.headers.origin || "";
      const isLocalhost = /^https?:\/\/localhost(:\d+)?$/.test(requestOrigin);
      const corsOrigin = allowedOrigins.includes(requestOrigin) || isLocalhost ? requestOrigin : allowedOrigins[1];
      reply.raw.writeHead(200, {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
        "Access-Control-Allow-Origin": corsOrigin,
        "Access-Control-Allow-Credentials": "true",
      });

      let fullResponse = "";
      let lastSuggestions: string[] | null = null;
      const statusRegex = /^__STATUS__(.+)__STATUS__$/;
      const suggestionsRegex = /^__SUGGESTIONS__(.+)__SUGGESTIONS__$/;

      try {
        for await (const chunk of handleMessage(
          session.documentText,
          chatHistory,
          userContent,
        )) {
          const statusMatch = statusRegex.exec(chunk);
          const suggestionsMatch = suggestionsRegex.exec(chunk);
          if (statusMatch) {
            const toolStatus = JSON.parse(statusMatch[1]);
            reply.raw.write(`data: ${JSON.stringify({ toolStatus })}\n\n`);
          } else if (suggestionsMatch) {
            const suggestions = JSON.parse(suggestionsMatch[1]);
            lastSuggestions = suggestions;
            reply.raw.write(`data: ${JSON.stringify({ suggestions })}\n\n`);
          } else {
            fullResponse += chunk;
            reply.raw.write(`data: ${JSON.stringify({ delta: chunk })}\n\n`);
          }
        }
      } catch (err) {
        console.error("Agent error:", err);
        reply.raw.write(
          `data: ${JSON.stringify({ error: "Ошибка при генерации ответа." })}\n\n`,
        );
      }

      // Final event
      reply.raw.write(
        `data: ${JSON.stringify({ done: true, toolsUsed: ["answer_question"] })}\n\n`,
      );

      // Clean suggest_next_questions text from response before saving
      // (model sometimes prints tool calls as text instead of using tool_calls)
      const cleanResponse = fullResponse
        .replace(/```(?:tool_call|json)?\s*suggest_next_questions[\s\S]*?```/g, "")
        .replace(/suggest_next_questions\(\{[\s\S]*?\}\)/g, "")
        .replace(/\n{3,}/g, "\n\n")
        .trim();

      // Save suggestions to session
      if (lastSuggestions) {
        await getDb().update(chatSessions).set({ lastSuggestions }).where(eq(chatSessions.id, sessionId));
      }

      // Save assistant message to DB
      await getDb().insert(messages).values({
        sessionId,
        role: "assistant",
        content: cleanResponse || fullResponse,
        toolsUsed: ["answer_question"],
      });

      reply.raw.end();
    },
  );

  // GET /api/sessions — list user's chat sessions
  app.get("/api/sessions", async (request: FastifyRequest, reply: FastifyReply) => {
    const rows = await getDb()
      .select({
        id: chatSessions.id,
        documentTitle: chatSessions.documentTitle,
        lastSuggestions: chatSessions.lastSuggestions,
        createdAt: chatSessions.createdAt,
        updatedAt: chatSessions.updatedAt,
      })
      .from(chatSessions)
      .where(eq(chatSessions.userId, request.user.id))
      .orderBy(asc(chatSessions.updatedAt));

    // Get last message preview for each session
    const sessionsWithPreview = await Promise.all(
      rows.map(async (s) => {
        const [lastMsg] = await getDb()
          .select({ content: messages.content, role: messages.role })
          .from(messages)
          .where(eq(messages.sessionId, s.id))
          .orderBy(asc(messages.createdAt))
          .limit(1);
        return {
          ...s,
          preview: lastMsg?.content?.slice(0, 50) ?? null,
        };
      }),
    );

    return reply.send({ sessions: sessionsWithPreview });
  });

  // DELETE /api/sessions/:sessionId — delete a chat session
  app.delete<{ Params: SessionParams }>(
    "/api/sessions/:sessionId",
    async (request, reply) => {
      const { sessionId } = request.params;

      const [session] = await getDb()
        .select({ id: chatSessions.id, userId: chatSessions.userId })
        .from(chatSessions)
        .where(eq(chatSessions.id, sessionId))
        .limit(1);

      if (!session) {
        return reply.status(404).send({ error: "Сессия не найдена." });
      }

      if (session.userId !== request.user.id) {
        return reply.status(403).send({ error: "Нет доступа к этой сессии." });
      }

      await getDb().delete(chatSessions).where(eq(chatSessions.id, sessionId));
      return reply.send({ ok: true });
    },
  );

  // GET /api/sessions/:sessionId/messages — get chat history
  app.get<{ Params: SessionParams }>(
    "/api/sessions/:sessionId/messages",
    async (request, reply) => {
      const { sessionId } = request.params;

      // Verify session exists
      const [session] = await getDb()
        .select({ id: chatSessions.id, userId: chatSessions.userId })
        .from(chatSessions)
        .where(eq(chatSessions.id, sessionId))
        .limit(1);

      if (!session) {
        return reply.status(404).send({ error: "Сессия не найдена." });
      }

      if (session.userId !== request.user.id) {
        return reply.status(403).send({ error: "Нет доступа к этой сессии." });
      }

      const dbMessages = await getDb()
        .select()
        .from(messages)
        .where(eq(messages.sessionId, sessionId))
        .orderBy(asc(messages.createdAt));

      return reply.send({ messages: dbMessages });
    },
  );
}
