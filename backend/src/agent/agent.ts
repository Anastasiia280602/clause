import OpenAI from "openai";
import { SYSTEM_PROMPT } from "./prompts/system.js";
import { buildMessages, countTokens, shouldSummarize, summarizeHistory } from "./context-manager.js";

export type ChatMessage = { role: "user" | "assistant"; content: string };

const openai = new OpenAI();

export async function* handleMessage(
  documentText: string,
  chatHistory: ChatMessage[],
  userMessage: string,
): AsyncGenerator<string> {
  const documentTokens = countTokens(SYSTEM_PROMPT + documentText);
  const historyTokens = countTokens(
    chatHistory.map((m) => m.content).join("\n"),
  );

  let chatSummary: string | null = null;
  let recentMessages = chatHistory;

  if (shouldSummarize(documentTokens, historyTokens)) {
    const splitIndex = Math.max(0, chatHistory.length - 6);
    const oldMessages = chatHistory.slice(0, splitIndex);
    recentMessages = chatHistory.slice(splitIndex);

    if (oldMessages.length > 0) {
      chatSummary = await summarizeHistory(oldMessages);
    }
  }

  const messages = buildMessages(
    SYSTEM_PROMPT,
    documentText,
    chatSummary,
    recentMessages,
    userMessage,
  );

  const stream = await openai.chat.completions.create({
    model: process.env["OPENAI_MODEL"] ?? "gpt-5.4",
    messages,
    stream: true,
    temperature: 0.3,
  });

  for await (const chunk of stream) {
    const delta = chunk.choices[0]?.delta?.content;
    if (delta) {
      yield delta;
    }
  }
}
