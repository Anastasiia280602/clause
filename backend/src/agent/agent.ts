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
  documentText: string | null,
  chatHistory: ChatMessage[],
  userMessage: string,
): AsyncGenerator<string> {
  const documentTokens = countTokens(SYSTEM_PROMPT + (documentText ?? ""));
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

  // Stream response — model can return content + tool_calls simultaneously
  const stream = await openai.chat.completions.create({
    model: process.env["OPENAI_MODEL"] ?? "gpt-5.4",
    messages,
    tools: TOOLS,
    tool_choice: "auto",
    parallel_tool_calls: false,
    stream: true,
    temperature: 0.3,
  });

  let toolCalls: { id: string; name: string; arguments: string }[] = [];
  let hasContent = false;

  for await (const chunk of stream) {
    const choice = chunk.choices[0];
    if (!choice) continue;

    const contentDelta = choice.delta?.content;
    if (contentDelta) {
      hasContent = true;
      yield contentDelta;
    }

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

  // Separate suggestions from real tool calls
  const realToolCalls: typeof toolCalls = [];
  for (const tc of toolCalls) {
    if (tc.name === "suggest_next_questions") {
      try {
        const args = JSON.parse(tc.arguments) as { questions?: string[]; suggestions?: string[] };
        const questions = args.questions ?? args.suggestions ?? [];
        if (questions.length > 0) {
          yield `__SUGGESTIONS__${JSON.stringify(questions)}__SUGGESTIONS__`;
        }
      } catch { /* ignore */ }
    } else {
      realToolCalls.push(tc);
    }
  }

  // Content streamed, no real tools — done
  if (hasContent && realToolCalls.length === 0) return;

  // Model returned ONLY tool calls without content — retry without tools to get text
  if (!hasContent && realToolCalls.length === 0) {
    const retryStream = await openai.chat.completions.create({
      model: process.env["OPENAI_MODEL"] ?? "gpt-5.4",
      messages,
      stream: true,
      temperature: 0.3,
    });
    for await (const chunk of retryStream) {
      const delta = chunk.choices[0]?.delta?.content;
      if (delta) yield delta;
    }
    return;
  }

  // Execute real tool calls (check_requisites etc.)
  const toolResultMessages: ChatCompletionMessageParam[] = [];
  for (const tc of realToolCalls) {
    yield `__STATUS__${JSON.stringify({ tool: tc.name, status: "running" })}__STATUS__`;
    const args = JSON.parse(tc.arguments) as Record<string, unknown>;
    const result = await executeToolCall(tc.name, args);
    yield `__STATUS__${JSON.stringify({ tool: tc.name, status: "done" })}__STATUS__`;
    toolResultMessages.push({
      role: "tool",
      tool_call_id: tc.id,
      content: result,
    });
  }

  const assistantMsg: ChatCompletionMessageParam = {
    role: "assistant",
    content: null,
    tool_calls: realToolCalls.map((tc) => ({
      id: tc.id,
      type: "function" as const,
      function: { name: tc.name, arguments: tc.arguments },
    })),
  };

  // Second call with tool results — also include suggest tool
  const secondStream = await openai.chat.completions.create({
    model: process.env["OPENAI_MODEL"] ?? "gpt-5.4",
    messages: [...messages, assistantMsg, ...toolResultMessages],
    tools: TOOLS,
    tool_choice: "auto",
    parallel_tool_calls: false,
    stream: true,
    temperature: 0.3,
  });

  for await (const chunk of secondStream) {
    const choice = chunk.choices[0];
    if (!choice) continue;

    const delta = choice.delta?.content;
    if (delta) yield delta;

    // Catch suggestions from second stream too
    const tcDeltas = choice.delta?.tool_calls;
    if (tcDeltas) {
      for (const tcd of tcDeltas) {
        const idx = tcd.index;
        if (!toolCalls[idx]) {
          toolCalls[idx] = { id: tcd.id ?? "", name: tcd.function?.name ?? "", arguments: "" };
        }
        if (tcd.function?.arguments) toolCalls[idx].arguments += tcd.function.arguments;
        if (tcd.function?.name) toolCalls[idx].name = tcd.function.name;
      }
    }
  }

  // Process any suggestions from second stream
  for (const tc of toolCalls.slice(realToolCalls.length)) {
    if (tc?.name === "suggest_next_questions") {
      try {
        const args = JSON.parse(tc.arguments) as { questions?: string[]; suggestions?: string[] };
        const questions = args.questions ?? args.suggestions ?? [];
        if (questions.length > 0) {
          yield `__SUGGESTIONS__${JSON.stringify(questions)}__SUGGESTIONS__`;
        }
      } catch { /* ignore */ }
    }
  }
}
