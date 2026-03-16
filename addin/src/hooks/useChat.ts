import { useCallback, useEffect, useRef, useState } from "react";

import { API_BASE } from "../config.js";

/** Words to reveal per animation frame tick */
const WORDS_PER_TICK = 1;
/** Milliseconds between ticks — higher = slower, smoother */
const TICK_INTERVAL_MS = 25;

export interface ChatMessage {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
}

const STORAGE_PREFIX = "clause-chat-";
const MAX_STORED_MESSAGES = 50;

function loadStoredChat(key: string): { messages: ChatMessage[]; sessionId: string | null } | null {
  try {
    const raw = localStorage.getItem(STORAGE_PREFIX + key);
    if (!raw) return null;
    const data = JSON.parse(raw);
    if (data && Array.isArray(data.messages)) {
      return { messages: data.messages, sessionId: data.sessionId ?? null };
    }
  } catch {
    // corrupted data
  }
  return null;
}

function saveChat(key: string, messages: ChatMessage[], sessionId: string | null) {
  try {
    const trimmed = messages.slice(-MAX_STORED_MESSAGES);
    localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify({ messages: trimmed, sessionId }));
  } catch {
    // localStorage full — silently ignore
  }
}

interface UseChatOptions {
  documentText?: string;
  documentTitle?: string;
  storageKey?: string;
}

export function useChat({ documentText, documentTitle, storageKey = "default" }: UseChatOptions = {}) {
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    const stored = loadStoredChat(storageKey);
    return stored?.messages ?? [];
  });
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [isStreaming, setIsStreaming] = useState(false);
  const [hasFirstToken, setHasFirstToken] = useState(false);
  const [toolStatus, setToolStatus] = useState<{ tool: string; status: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const sessionIdRef = useRef<string | null>(loadStoredChat(storageKey)?.sessionId ?? null);
  const abortRef = useRef<AbortController | null>(null);

  // Persist messages to localStorage whenever they change
  useEffect(() => {
    saveChat(storageKey, messages, sessionIdRef.current);
  }, [messages, storageKey]);

  // Typewriter buffer: network fills it, animation drains it
  const fullTextRef = useRef("");
  const visibleWordCountRef = useRef(0);
  const tickerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Keep refs in sync for use in ensureSession
  const documentTextRef = useRef(documentText);
  const documentTitleRef = useRef(documentTitle);
  documentTextRef.current = documentText;
  documentTitleRef.current = documentTitle;

  const ensureSession = async (): Promise<string> => {
    if (sessionIdRef.current) return sessionIdRef.current;

    const res = await fetch(`${API_BASE}/api/sessions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(localStorage.getItem("bearer_token") ? { Authorization: `Bearer ${localStorage.getItem("bearer_token")}` } : {}),
      },
      body: JSON.stringify({ text: documentTextRef.current, title: documentTitleRef.current }),
    });

    if (!res.ok) throw new Error("Не удалось создать сессию");
    const data = await res.json();
    sessionIdRef.current = data.sessionId;
    return data.sessionId;
  };

  const startTicker = (aiMsgId: string) => {
    if (tickerRef.current) return;
    tickerRef.current = setInterval(() => {
      const full = fullTextRef.current;
      const words = full.split(/(\s+)/); // keep whitespace tokens
      const current = visibleWordCountRef.current;
      if (current >= words.length) return; // nothing new to show

      const next = Math.min(current + WORDS_PER_TICK, words.length);
      visibleWordCountRef.current = next;
      const visible = words.slice(0, next).join("");
      setMessages((prev) =>
        prev.map((m) => (m.id === aiMsgId ? { ...m, content: visible } : m))
      );
    }, TICK_INTERVAL_MS);
  };

  const stopTicker = () => {
    if (tickerRef.current) {
      clearInterval(tickerRef.current);
      tickerRef.current = null;
    }
  };

  /** Wait for ticker to finish revealing all buffered text */
  const waitForTickerDone = (aiMsgId: string): Promise<void> => {
    return new Promise((resolve) => {
      const check = setInterval(() => {
        const words = fullTextRef.current.split(/(\s+)/);
        if (visibleWordCountRef.current >= words.length) {
          clearInterval(check);
          stopTicker();
          // Final sync to ensure full text is set
          setMessages((prev) =>
            prev.map((m) => (m.id === aiMsgId ? { ...m, content: fullTextRef.current } : m))
          );
          resolve();
        }
      }, TICK_INTERVAL_MS);
    });
  };

  const sendMessage = useCallback(async (text: string) => {
    if (!text.trim() || isStreaming) return;

    setError(null);
    setSuggestions([]);
    const userMsg: ChatMessage = { id: crypto.randomUUID(), role: "user", content: text };
    const aiMsg: ChatMessage = { id: crypto.randomUUID(), role: "assistant", content: "" };

    // Reset typewriter buffer
    fullTextRef.current = "";
    visibleWordCountRef.current = 0;

    setMessages((prev) => [...prev, userMsg]);
    setIsStreaming(true);
    setHasFirstToken(false);
    setToolStatus(null);

    try {
      const sessionId = await ensureSession();
      const controller = new AbortController();
      abortRef.current = controller;

      const res = await fetch(`${API_BASE}/api/sessions/${sessionId}/messages`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(localStorage.getItem("bearer_token") ? { Authorization: `Bearer ${localStorage.getItem("bearer_token")}` } : {}),
        },
        body: JSON.stringify({ content: text }),
        signal: controller.signal,
      });

      if (!res.ok) throw new Error("Ошибка при отправке сообщения");
      if (!res.body) throw new Error("Нет тела ответа");

      setMessages((prev) => [...prev, aiMsg]);

      // Start the visual ticker
      startTicker(aiMsg.id);

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let sseBuffer = "";
      let gotFirstToken = false;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        sseBuffer += decoder.decode(value, { stream: true });
        const lines = sseBuffer.split("\n");
        sseBuffer = lines.pop() ?? "";

        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          const raw = line.slice(6).trim();
          if (!raw) continue;

          try {
            const parsed = JSON.parse(raw);

            if (parsed.toolStatus) {
              setToolStatus(parsed.toolStatus);
            }

            if (parsed.suggestions) {
              setSuggestions(parsed.suggestions);
            }

            if (parsed.delta) {
              if (!gotFirstToken) {
                gotFirstToken = true;
                setHasFirstToken(true);
              }
              // Append to buffer — ticker will reveal gradually
              fullTextRef.current += parsed.delta;
            }

            if (parsed.error) {
              throw new Error(parsed.error);
            }
          } catch (e) {
            if (e instanceof SyntaxError) continue;
            throw e;
          }
        }
      }

      // Stream ended — let ticker finish naturally
      await waitForTickerDone(aiMsg.id);
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        await waitForTickerDone(aiMsg.id);
        const systemMsg: ChatMessage = {
          id: crypto.randomUUID(),
          role: "system",
          content: "Генерация остановлена",
        };
        setMessages((prev) => [...prev, systemMsg]);
      } else {
        stopTicker();
        // Показываем ошибку как сообщение от ассистента, чтобы не терялась при перезагрузке
        const errorContent = "Извините, произошла ошибка на моей стороне. Пожалуйста, попробуйте отправить сообщение ещё раз.";
        setMessages((prev) => {
          // Если AI-сообщение пустое — заменяем его на ошибку, иначе добавляем новое
          const hasContent = prev.some((m) => m.id === aiMsg.id && m.content);
          if (hasContent) {
            return [...prev, { id: crypto.randomUUID(), role: "assistant" as const, content: errorContent }];
          }
          return prev.map((m) => m.id === aiMsg.id ? { ...m, content: errorContent } : m);
        });
      }
    } finally {
      setIsStreaming(false);
      setHasFirstToken(false);
      setToolStatus(null);
      abortRef.current = null;
    }
  }, [isStreaming]);

  const stopGeneration = useCallback(() => {
    abortRef.current?.abort();
  }, []);

  const resetChat = useCallback(() => {
    abortRef.current?.abort();
    stopTicker();
    fullTextRef.current = "";
    visibleWordCountRef.current = 0;
    setMessages([]);
    setIsStreaming(false);
    setHasFirstToken(false);
    setError(null);
    sessionIdRef.current = null;
    try { localStorage.removeItem(STORAGE_PREFIX + storageKey); } catch { /* ignore */ }
  }, [storageKey]);

  return { messages, suggestions, isStreaming, hasFirstToken, toolStatus, error, sendMessage, stopGeneration, resetChat };
}
