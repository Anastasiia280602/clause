import { SYSTEM_PROMPT } from "./prompts/system.js";
import { buildMessages, countTokens, shouldSummarize, summarizeHistory } from "./context-manager.js";
import { openai } from "./openai.js";
import { TOOLS } from "./tools/index.js";
import { checkRequisites, type PartyInput } from "./tools/check-requisites.js";
import type { ChatCompletionMessageParam } from "openai/resources/chat/completions";

export type ChatMessage = { role: "user" | "assistant"; content: string };

async function executeToolCall(name: string, args: Record<string, unknown>): Promise<string> {
  if (name === "check_requisites") {
    const parties = args.parties as PartyInput[];
    const result = await checkRequisites(parties);
    return JSON.stringify(result, null, 2);
  }
  return JSON.stringify({ error: `Unknown tool: ${name}` });
}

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

  const messages: ChatCompletionMessageParam[] = buildMessages(
    SYSTEM_PROMPT,
    documentText,
    chatSummary,
    recentMessages,
    userMessage,
  );

  // First call — may result in tool_calls or content
  const firstStream = await openai.chat.completions.create({
    model: process.env["OPENAI_MODEL"] ?? "gpt-5.4",
    messages,
    tools: TOOLS,
    stream: true,
    temperature: 0.3,
  });

  // Accumulate potential tool calls from the stream
  let toolCalls: { id: string; name: string; arguments: string }[] = [];
  let hasContent = false;

  for await (const chunk of firstStream) {
    const choice = chunk.choices[0];
    if (!choice) continue;

    // Stream content directly if present
    const contentDelta = choice.delta?.content;
    if (contentDelta) {
      hasContent = true;
      yield contentDelta;
    }

    // Accumulate tool call deltas
    const tcDeltas = choice.delta?.tool_calls;
    if (tcDeltas) {
      for (const tcd of tcDeltas) {
        const idx = tcd.index;
        if (!toolCalls[idx]) {
          toolCalls[idx] = { id: tcd.id ?? "", name: tcd.function?.name ?? "", arguments: "" };
        }
        if (tcd.id) toolCalls[idx].id = tcd.id;
        if (tcd.function?.name) toolCalls[idx].name = tcd.function.name;
        if (tcd.function?.arguments) toolCalls[idx].arguments += tcd.function.arguments;
      }
    }
  }

  // If we already streamed content (no tool calls), we're done
  if (hasContent || toolCalls.length === 0) return;

  // Execute tool calls and build follow-up messages
  const assistantMsg: ChatCompletionMessageParam = {
    role: "assistant",
    content: null,
    tool_calls: toolCalls.map((tc) => ({
      id: tc.id,
      type: "function" as const,
      function: { name: tc.name, arguments: tc.arguments },
    })),
  };

  const toolResultMessages: ChatCompletionMessageParam[] = [];
  for (const tc of toolCalls) {
    const args = JSON.parse(tc.arguments) as Record<string, unknown>;
    const result = await executeToolCall(tc.name, args);
    toolResultMessages.push({
      role: "tool",
      tool_call_id: tc.id,
      content: result,
    });
  }

  // Second call — stream the final response
  const secondStream = await openai.chat.completions.create({
    model: process.env["OPENAI_MODEL"] ?? "gpt-5.4",
    messages: [...messages, assistantMsg, ...toolResultMessages],
    tools: TOOLS,
    stream: true,
    temperature: 0.3,
  });

  for await (const chunk of secondStream) {
    const delta = chunk.choices[0]?.delta?.content;
    if (delta) {
      yield delta;
    }
  }
}
