import { useState, useCallback } from "react";
import { useChat } from "../hooks/useChat";
import { useDocumentHash } from "../hooks/useDocumentHash";
import { MessageList } from "../components/MessageList";
import { Composer } from "../components/Composer";
import { SuggestedPrompts } from "../components/SuggestedPrompts";
import { Toast } from "../components/Toast";
import { ChatTabs } from "../components/ChatTabs";
import type { ChatTab } from "../components/ChatTabs";

const DOC_SUGGESTIONS = [
  "Проверь реквизиты",
  "Найди проблемы и риски",
  "Объясни условия",
];

const GENERAL_SUGGESTIONS = [
  "Как составить претензию?",
  "Сроки исковой давности",
];

let nextTabId = 1;
function createTab(): ChatTab {
  const id = `tab-${nextTabId++}`;
  return { id, title: "Новый чат", hasMessages: false };
}

export function ChatPage() {
  const { documentHash, documentTitle, documentText, isOfficeReady, refreshDocument } = useDocumentHash();
  const { messages, suggestions, isStreaming, hasFirstToken, toolStatus, error, sendMessage, stopGeneration, resetChat } = useChat({
    documentText: isOfficeReady ? documentText : "",
    documentTitle: isOfficeReady ? documentTitle : "",
    storageKey: isOfficeReady ? documentHash : "browser-chat",
  });

  const [input, setInput] = useState("");
  const [toast, setToast] = useState<string | null>(null);
  const [tabs, setTabs] = useState<ChatTab[]>(() => [createTab()]);
  const [activeTabId, setActiveTabId] = useState(() => tabs[0]!.id);

  const handleSend = useCallback(async () => {
    const text = input.trim();
    if (!text) return;
    setInput("");
    // Update tab title from first message
    setTabs((prev) =>
      prev.map((t) =>
        t.id === activeTabId && !t.hasMessages
          ? { ...t, title: text.slice(0, 25), hasMessages: true }
          : t.id === activeTabId
            ? { ...t, hasMessages: true }
            : t,
      ),
    );
    await refreshDocument();
    sendMessage(text);
  }, [input, activeTabId, refreshDocument, sendMessage]);

  const handleSuggestion = useCallback(async (text: string) => {
    setTabs((prev) =>
      prev.map((t) =>
        t.id === activeTabId && !t.hasMessages
          ? { ...t, title: text.slice(0, 25), hasMessages: true }
          : t.id === activeTabId
            ? { ...t, hasMessages: true }
            : t,
      ),
    );
    await refreshDocument();
    sendMessage(text);
  }, [activeTabId, refreshDocument, sendMessage]);

  const handleSelectTab = useCallback((id: string) => {
    if (id === activeTabId) return;
    setActiveTabId(id);
    resetChat();
  }, [activeTabId, resetChat]);

  const handleNewTab = useCallback(() => {
    const tab = createTab();
    setTabs((prev) => [...prev, tab]);
    setActiveTabId(tab.id);
    resetChat();
  }, [resetChat]);

  const handleCloseTab = useCallback((id: string) => {
    setTabs((prev) => {
      const next = prev.filter((t) => t.id !== id);
      if (next.length === 0) {
        const tab = createTab();
        next.push(tab);
      }
      if (id === activeTabId) {
        const closedIdx = prev.findIndex((t) => t.id === id);
        const newActive = next[Math.min(closedIdx, next.length - 1)]!;
        setActiveTabId(newActive.id);
        resetChat();
      }
      return next;
    });
  }, [activeTabId, resetChat]);

  const isEmpty = messages.length === 0 && !isStreaming;
  const hasDocument = isOfficeReady && !!documentText;
  const emptySuggestions = hasDocument ? DOC_SUGGESTIONS : GENERAL_SUGGESTIONS;

  return (
    <div className="chat-page">
      <ChatTabs
        tabs={tabs}
        activeTabId={activeTabId}
        onSelect={handleSelectTab}
        onClose={handleCloseTab}
        onNew={handleNewTab}
      />
      {isEmpty ? (
        <div className="chat-page__empty">
          <div className="chat-page__welcome">
            <span className="chat-page__spark">&#10022;</span>
            <h1 className="chat-page__title">
              {hasDocument ? "Спросите что угодно о документе" : "Задайте любой юридический вопрос"}
            </h1>
            <p className="chat-page__subtitle">
              {hasDocument ? "Clause проанализирует договор и ответит на ваши вопросы" : "Clause поможет разобраться в юридических вопросах"}
            </p>
          </div>
          <div className="chat-page__suggestions">
            {emptySuggestions.map((text) => (
              <button
                key={text}
                type="button"
                className="chat-page__suggestion"
                onClick={() => handleSuggestion(text)}
              >
                {text}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <MessageList
          messages={messages}
          isStreaming={isStreaming}
          hasFirstToken={hasFirstToken}
          toolStatus={toolStatus}
          onToast={setToast}
        />
      )}
      {error && (
        <div className="error-banner">
          <span>&#9888; {error}</span>
        </div>
      )}
      <SuggestedPrompts suggestions={suggestions} onSelect={handleSuggestion} />
      <Composer
        value={input}
        onChange={setInput}
        onSend={handleSend}
        onStop={stopGeneration}
        isStreaming={isStreaming}
      />
      <p className="chat-page__disclaimer">Clause может допускать ошибки. Проверяйте важную информацию.</p>
      {toast && <Toast message={toast} onDismiss={() => setToast(null)} />}
    </div>
  );
}
