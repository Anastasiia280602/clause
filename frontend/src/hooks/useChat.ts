import { useCallback, useEffect, useRef, useState } from "react";
import { API_BASE } from "../config.js";

const WORDS_PER_TICK = 1;
const TICK_INTERVAL_MS = 25;

export interface ChatMessage {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
}

export interface ChatSession {
  id: string;
  documentTitle: string;
  preview: string | null;
  lastSuggestions: string[] | null;
  createdAt: string;
  updatedAt: string;
}

function authHeaders(): Record<string, string> {
  const token = localStorage.getItem("bearer_token");
  return token ? { Authorization: `Bearer ${token}` } : {};
}

// ── API helpers ─────────────────────────────────────────────────────────────

async function fetchSessions(): Promise<ChatSession[]> {
  const res = await fetch(`${API_BASE}/api/sessions`, {
    headers: authHeaders(),
  });
  if (!res.ok) return [];
  const data = await res.json();
  return data.sessions ?? [];
}

async function fetchMessages(sessionId: string): Promise<ChatMessage[]> {
  const res = await fetch(`${API_BASE}/api/sessions/${sessionId}/messages`, {
    headers: authHeaders(),
  });
  if (!res.ok) return [];
  const data = await res.json();
  return (data.messages ?? []).map((m: { id: string; role: string; content: string }) => ({
    id: m.id,
    role: m.role as ChatMessage["role"],
    content: m.content,
  }));
}

async function createSession(text?: string, title?: string): Promise<string> {
  const res = await fetch(`${API_BASE}/api/sessions`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...authHeaders() },
    body: JSON.stringify({ text, title }),
  });
  if (!res.ok) throw new Error("Не удалось создать сессию");
  const data = await res.json();
  return data.sessionId;
}

async function deleteSession(sessionId: string): Promise<void> {
  await fetch(`${API_BASE}/api/sessions/${sessionId}`, {
    method: "DELETE",
    headers: authHeaders(),
  });
}

// ── Hook ────────────────────────────────────────────────────────────────────

interface UseChatOptions {
  documentText?: string;
  documentTitle?: string;
}

export function useChat({ documentText, documentTitle }: UseChatOptions = {}) {
  // Sessions (tabs)
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [openTabs, setOpenTabs] = useState<string[]>(() => {
    try {
      const stored = localStorage.getItem("clause-open-tabs");
      return stored ? JSON.parse(stored) : [];
    } catch { return []; }
  });
  const [sessionsLoaded, setSessionsLoaded] = useState(false);

  // Messages for active session
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [isStreaming, setIsStreaming] = useState(false);
  const [hasFirstToken, setHasFirstToken] = useState(false);
  const [toolStatus, setToolStatus] = useState<{ tool: string; status: string } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const silentAbortRef = useRef(false); // true = don't show "Генерация остановлена"
  const fullTextRef = useRef("");
  const visibleWordCountRef = useRef(0);
  const tickerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Persist open tabs
  useEffect(() => {
    try { localStorage.setItem("clause-open-tabs", JSON.stringify(openTabs)); } catch { /* */ }
  }, [openTabs]);

  const documentTextRef = useRef(documentText);
  const documentTitleRef = useRef(documentTitle);
  documentTextRef.current = documentText;
  documentTitleRef.current = documentTitle;

  // ── Load sessions on mount ──────────────────────────────────────────────

  useEffect(() => {
    fetchSessions().then((list) => {
      setSessions(list);
      setSessionsLoaded(true);

      const sessionIds = new Set(list.map((s) => s.id));
      // Restore open tabs from localStorage, filter out deleted sessions
      const storedTabs = openTabs.filter((id) => sessionIds.has(id));

      if (storedTabs.length > 0) {
        setOpenTabs(storedTabs);
        setActiveSessionId(storedTabs[storedTabs.length - 1]!);
      } else if (list.length > 0) {
        const last = list[list.length - 1]!;
        setOpenTabs([last.id]);
        setActiveSessionId(last.id);
      }
    });
  }, []);

  // ── Load messages when active session changes ───────────────────────────

  useEffect(() => {
    if (!activeSessionId) {
      setMessages([]);
      setSuggestions([]);
      return;
    }
    // Don't reload messages if we're currently streaming (session just created)
    if (isStreaming) return;
    fetchMessages(activeSessionId).then(setMessages);
  }, [activeSessionId]);

  // Restore suggestions when sessions data is available
  useEffect(() => {
    if (!activeSessionId || isStreaming) return;
    const session = sessions.find((s) => s.id === activeSessionId);
    if (session?.lastSuggestions) {
      setSuggestions(session.lastSuggestions);
    }
  }, [activeSessionId, sessions]);

  // ── Typewriter ──────────────────────────────────────────────────────────

  const startTicker = (aiMsgId: string) => {
    if (tickerRef.current) return;
    tickerRef.current = setInterval(() => {
      const full = fullTextRef.current;
      const words = full.split(/(\s+)/);
      const current = visibleWordCountRef.current;
      if (current >= words.length) return;

      const next = Math.min(current + WORDS_PER_TICK, words.length);
      visibleWordCountRef.current = next;
      const visible = words.slice(0, next).join("");
      setMessages((prev) =>
        prev.map((m) => (m.id === aiMsgId ? { ...m, content: visible } : m)),
      );
    }, TICK_INTERVAL_MS);
  };

  const stopTicker = () => {
    if (tickerRef.current) {
      clearInterval(tickerRef.current);
      tickerRef.current = null;
    }
  };

  const waitForTickerDone = (aiMsgId: string): Promise<void> => {
    return new Promise((resolve) => {
      const check = setInterval(() => {
        const words = fullTextRef.current.split(/(\s+)/);
        if (visibleWordCountRef.current >= words.length) {
          clearInterval(check);
          stopTicker();
          setMessages((prev) =>
            prev.map((m) => (m.id === aiMsgId ? { ...m, content: fullTextRef.current } : m)),
          );
          resolve();
        }
      }, TICK_INTERVAL_MS);
    });
  };

  // ── Send message ────────────────────────────────────────────────────────

  const sendMessage = useCallback(async (text: string) => {
    if (!text.trim() || isStreaming) return;

    setError(null);
    setSuggestions([]);
    const userMsg: ChatMessage = { id: crypto.randomUUID(), role: "user", content: text };
    const aiMsg: ChatMessage = { id: crypto.randomUUID(), role: "assistant", content: "" };

    fullTextRef.current = "";
    visibleWordCountRef.current = 0;

    setMessages((prev) => [...prev, userMsg]);
    setIsStreaming(true);
    setHasFirstToken(false);
    setToolStatus(null);

    try {
      // Create session if none active
      let sessionId = activeSessionId;
      if (!sessionId) {
        sessionId = await createSession(documentTextRef.current, documentTitleRef.current);
        setActiveSessionId(sessionId);
        // Add to sessions list and open tabs
        setOpenTabs((prev) => [...prev.filter((id) => id !== sessionId), sessionId!]);
        setSessions((prev) => [
          ...prev,
          {
            id: sessionId!,
            documentTitle: documentTitleRef.current || "Новый чат",
            preview: text.slice(0, 50),
            lastSuggestions: null,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          },
        ]);
      }

      const controller = new AbortController();
      abortRef.current = controller;

      const res = await fetch(`${API_BASE}/api/sessions/${sessionId}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json", ...authHeaders() },
        body: JSON.stringify({ content: text }),
        signal: controller.signal,
      });

      if (!res.ok) throw new Error("Ошибка при отправке сообщения");
      if (!res.body) throw new Error("Нет тела ответа");

      setMessages((prev) => [...prev, aiMsg]);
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
            if (parsed.toolStatus) setToolStatus(parsed.toolStatus);
            if (parsed.suggestions) {
              setSuggestions(parsed.suggestions);
              // Update local session data so tab switch restores them
              setSessions((prev) => prev.map((s) =>
                s.id === activeSessionId ? { ...s, lastSuggestions: parsed.suggestions } : s,
              ));
            }
            if (parsed.delta) {
              if (!gotFirstToken) {
                gotFirstToken = true;
                setHasFirstToken(true);
              }
              fullTextRef.current += parsed.delta;
            }
            if (parsed.error) throw new Error(parsed.error);
          } catch (e) {
            if (e instanceof SyntaxError) continue;
            throw e;
          }
        }
      }

      await waitForTickerDone(aiMsg.id);

      // Update session preview
      setSessions((prev) =>
        prev.map((s) =>
          s.id === sessionId
            ? { ...s, preview: text.slice(0, 50), updatedAt: new Date().toISOString() }
            : s,
        ),
      );
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        if (silentAbortRef.current) {
          silentAbortRef.current = false;
          stopTicker();
        } else {
          stopTicker();
          // Replace AI message with "stopped" and add system message
          setMessages((prev) =>
            prev
              .filter((m) => m.id !== aiMsg.id)
              .concat({ id: crypto.randomUUID(), role: "system", content: "Генерация остановлена" }),
          );
        }
      } else {
        stopTicker();
        const errorContent = "Извините, произошла ошибка на моей стороне. Пожалуйста, попробуйте отправить сообщение ещё раз.";
        setMessages((prev) => {
          const hasContent = prev.some((m) => m.id === aiMsg.id && m.content);
          if (hasContent) {
            return [...prev, { id: crypto.randomUUID(), role: "assistant" as const, content: errorContent }];
          }
          return prev.map((m) => (m.id === aiMsg.id ? { ...m, content: errorContent } : m));
        });
      }
    } finally {
      setIsStreaming(false);
      setHasFirstToken(false);
      setToolStatus(null);
      abortRef.current = null;
    }
  }, [isStreaming, activeSessionId]);

  // ── Session management ──────────────────────────────────────────────────

  const switchSession = useCallback((sessionId: string) => {
    if (sessionId === activeSessionId) return;
    silentAbortRef.current = true;
    abortRef.current?.abort();
    stopTicker();
    setIsStreaming(false);
    setSuggestions([]);
    setActiveSessionId(sessionId);
    // Ensure tab is open
    setOpenTabs((prev) => prev.includes(sessionId) ? prev : [...prev, sessionId]);
  }, [activeSessionId]);

  const newChat = useCallback(() => {
    silentAbortRef.current = true;
    abortRef.current?.abort();
    stopTicker();
    setIsStreaming(false);
    setMessages([]);
    setSuggestions([]);
    setActiveSessionId(null);
  }, []);

  // Close tab (hide, not delete)
  const closeTab = useCallback((sessionId: string) => {
    setOpenTabs((prev) => {
      const next = prev.filter((id) => id !== sessionId);
      if (sessionId === activeSessionId) {
        // Switch to last remaining tab or new chat
        const newActive = next.length > 0 ? next[next.length - 1]! : null;
        setActiveSessionId(newActive);
        if (!newActive) {
          setMessages([]);
          setSuggestions([]);
        }
      }
      return next;
    });
  }, [activeSessionId]);

  // Delete session permanently from server
  const deleteSessionFn = useCallback(async (sessionId: string) => {
    await deleteSession(sessionId);
    setSessions((prev) => prev.filter((s) => s.id !== sessionId));
    setOpenTabs((prev) => prev.filter((id) => id !== sessionId));
    if (sessionId === activeSessionId) {
      setActiveSessionId(null);
      setMessages([]);
      setSuggestions([]);
    }
  }, [activeSessionId]);

  const stopGeneration = useCallback(() => {
    abortRef.current?.abort();
  }, []);

  return {
    // Session state
    sessions,
    activeSessionId,
    openTabs,
    sessionsLoaded,
    // Message state
    messages,
    suggestions,
    isStreaming,
    hasFirstToken,
    toolStatus,
    error,
    // Actions
    sendMessage,
    stopGeneration,
    switchSession,
    newChat,
    closeTab,
    deleteSession: deleteSessionFn,
  };
}
