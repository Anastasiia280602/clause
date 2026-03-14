import { encoding_for_model } from "tiktoken";
import OpenAI from "openai";
import type { ChatMessage } from "./agent.js";

export const MAX_CONTEXT_TOKENS = 400_000;
export const RESPONSE_RESERVE_RATIO = 0.2;
export const SUMMARIZE_THRESHOLD = 0.7;

const enc = encoding_for_model("gpt-4o" as Parameters<typeof encoding_for_model>[0]);

export function countTokens(text: string): number {
  return enc.encode(text).length;
}

type OpenAIMessage = OpenAI.Chat.Completions.ChatCompletionMessageParam;

export function buildMessages(
  systemPrompt: string,
  documentText: string,
  chatSummary: string | null,
  recentMessages: ChatMessage[],
  userMessage: string,
): OpenAIMessage[] {
  const systemContent = chatSummary
    ? `${systemPrompt}\n\n<document>\n${documentText}\n</document>\n\n<chat_summary>\n${chatSummary}\n</chat_summary>`
    : `${systemPrompt}\n\n<document>\n${documentText}\n</document>`;

  const messages: OpenAIMessage[] = [
    { role: "system", content: systemContent },
  ];

  for (const msg of recentMessages) {
    messages.push({ role: msg.role, content: msg.content });
  }

  messages.push({ role: "user", content: userMessage });

  return messages;
}

export function shouldSummarize(
  documentTokens: number,
  historyTokens: number,
  maxTokens: number = MAX_CONTEXT_TOKENS,
): boolean {
  const availableForHistory =
    maxTokens * (1 - RESPONSE_RESERVE_RATIO) - documentTokens;
  if (availableForHistory <= 0) return true;
  return historyTokens / availableForHistory >= SUMMARIZE_THRESHOLD;
}

const openai = new OpenAI();

export async function summarizeHistory(
  messages: ChatMessage[],
): Promise<string> {
  const formatted = messages
    .map((m) => `${m.role === "user" ? "Пользователь" : "Ассистент"}: ${m.content}`)
    .join("\n\n");

  const response = await openai.chat.completions.create({
    model: process.env["OPENAI_SUMMARIZE_MODEL"] ?? "gpt-5.4-mini",
    messages: [
      {
        role: "system",
        content:
          "Сделай краткое резюме следующего диалога между пользователем и юридическим ассистентом. Сохрани ключевые факты, вопросы и ответы. Пиши на русском языке.",
      },
      { role: "user", content: formatted },
    ],
    temperature: 0.3,
    max_tokens: 1024,
  });

  return response.choices[0]?.message?.content ?? "";
}
