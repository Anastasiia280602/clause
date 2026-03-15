import { useCallback, useRef, useState } from "react";

const API_BASE = ""; // proxied through Vite in dev, same origin in prod

/** Characters to reveal per animation frame tick */
const CHARS_PER_TICK = 2;
/** Milliseconds between ticks — higher = slower, smoother */
const TICK_INTERVAL_MS = 30;

export interface ChatMessage {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
}

export function useChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isStreaming, setIsStreaming] = useState(false);
  const [hasFirstToken, setHasFirstToken] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const sessionIdRef = useRef<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  // Typewriter buffer: network fills it, animation drains it
  const fullTextRef = useRef("");
  const visibleLenRef = useRef(0);
  const tickerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const ensureSession = async (): Promise<string> => {
    if (sessionIdRef.current) return sessionIdRef.current;

    let documentText = "Тестовый документ. Откройте документ в Word для полноценной работы.";
    let title = "Тестовый документ";

    if (typeof Office !== "undefined" && Office.context?.document) {
      try {
        documentText = await new Promise<string>((resolve, reject) => {
          Word.run(async (context) => {
            const body = context.document.body;
            body.load("text");
            const props = context.document.properties;
            props.load("title");
            await context.sync();
            title = props.title || "Документ";
            resolve(body.text);
          }).catch(reject);
        });
      } catch {
        // Office.js not available
      }
    }

    const res = await fetch(`${API_BASE}/api/sessions`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: documentText, title }),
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
      const current = visibleLenRef.current;
      if (current >= full.length) return; // nothing new to show

      const next = Math.min(current + CHARS_PER_TICK, full.length);
      visibleLenRef.current = next;
      const visible = full.slice(0, next);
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
        if (visibleLenRef.current >= fullTextRef.current.length) {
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
    const userMsg: ChatMessage = { id: crypto.randomUUID(), role: "user", content: text };
    const aiMsg: ChatMessage = { id: crypto.randomUUID(), role: "assistant", content: "" };

    // Reset typewriter buffer
    fullTextRef.current = "";
    visibleLenRef.current = 0;

    setMessages((prev) => [...prev, userMsg]);
    setIsStreaming(true);
    setHasFirstToken(false);

    try {
      const sessionId = await ensureSession();
      const controller = new AbortController();
      abortRef.current = controller;

      const res = await fetch(`${API_BASE}/api/sessions/${sessionId}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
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
        const msg = err instanceof Error ? err.message : "Произошла ошибка";
        setError(msg);
        setMessages((prev) => prev.filter((m) => m.id !== aiMsg.id || m.content));
      }
    } finally {
      setIsStreaming(false);
      setHasFirstToken(false);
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
    visibleLenRef.current = 0;
    setMessages([]);
    setIsStreaming(false);
    setHasFirstToken(false);
    setError(null);
    sessionIdRef.current = null;
  }, []);

  return { messages, isStreaming, hasFirstToken, error, sendMessage, stopGeneration, resetChat };
}
