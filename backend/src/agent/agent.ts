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

  // Extract suggestions from tool calls first (always process these)
  const realToolCalls: typeof toolCalls = [];
  let hasSuggestions = false;
  for (const tc of toolCalls) {
    if (tc.name === "suggest_next_questions") {
      try {
        const args = JSON.parse(tc.arguments) as { suggestions: string[] };
        yield `__SUGGESTIONS__${JSON.stringify(args.suggestions)}__SUGGESTIONS__`;
        hasSuggestions = true;
      } catch { /* ignore parse errors */ }
    } else {
      realToolCalls.push(tc);
    }
  }

  // If we already streamed content and no real tool calls — done
  if (hasContent && realToolCalls.length === 0) {
    if (!hasSuggestions) {
      yield* generateSuggestions(messages, userMessage);
    }
    return;
  }

  // Model returned ONLY suggest_next_questions without content — need to get actual answer
  if (realToolCalls.length === 0 && !hasContent) {
    const retryStream = await openai.chat.completions.create({
      model: process.env["OPENAI_MODEL"] ?? "gpt-5.4",
      messages,
      stream: true,
      temperature: 0.3,
      // No tools — force text response
    });
    for await (const chunk of retryStream) {
      const delta = chunk.choices[0]?.delta?.content;
      if (delta) yield delta;
    }
    if (!hasSuggestions) {
      yield* generateSuggestions(messages, userMessage);
    }
    return;
  }

  // Execute real tool calls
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

  // Generate suggestions after tool execution if not already provided
  if (!hasSuggestions) {
    yield* generateSuggestions(messages, userMessage);
  }
}

async function* generateSuggestions(
  messages: ChatCompletionMessageParam[],
  userMessage: string,
): AsyncGenerator<string> {
  try {
    const result = await openai.chat.completions.create({
      model: process.env["OPENAI_SUMMARIZE_MODEL"] ?? "gpt-5.4-mini",
      messages: [
        {
          role: "system",
          content: "На основе контекста диалога предложи 2-3 коротких вопроса, которые пользователь мог бы задать дальше. Отвечай ТОЛЬКО JSON массивом строк, без markdown.",
        },
        { role: "user", content: `Последний вопрос пользователя: "${userMessage}". Предложи follow-up вопросы.` },
      ],
      temperature: 0.5,
      max_tokens: 150,
    });
    const text = result.choices[0]?.message?.content?.trim();
    if (text) {
      const suggestions = JSON.parse(text) as string[];
      if (Array.isArray(suggestions) && suggestions.length > 0) {
        yield `__SUGGESTIONS__${JSON.stringify(suggestions)}__SUGGESTIONS__`;
      }
    }
  } catch {
    // Non-critical — silently skip suggestions
  }
}
