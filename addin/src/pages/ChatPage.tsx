import { useState, useCallback } from "react";
import { useChat } from "../hooks/useChat";
import { useDocumentHash } from "../hooks/useDocumentHash";
import { MessageList } from "../components/MessageList";
import { Composer } from "../components/Composer";
import { SuggestedPrompts } from "../components/SuggestedPrompts";
import { Toast } from "../components/Toast";
import { ChatTabs } from "../components/ChatTabs";

const DOC_SUGGESTIONS = [
  "Что ты умеешь?",
  "Проверь реквизиты сторон",
  "Найди риски и проблемы",
  "Объясни ключевые условия",
];

const GENERAL_SUGGESTIONS = [
  "Что ты умеешь?",
  "Составь шаблон претензии по договору поставки",
  "Какие существенные условия договора аренды?",
  "Чем отличается неустойка от штрафа?",
];

export function ChatPage() {
  const { documentTitle, documentText, isOfficeReady, refreshDocument } = useDocumentHash();
  const {
    sessions,
    activeSessionId,
    sessionsLoaded,
    messages,
    suggestions,
    isStreaming,
    hasFirstToken,
    toolStatus,
    error,
    sendMessage,
    stopGeneration,
    switchSession,
    newChat,
    closeSession,
  } = useChat({
    documentText: isOfficeReady ? documentText : undefined,
    documentTitle: isOfficeReady ? documentTitle : undefined,
  });

  const [input, setInput] = useState("");
  const [toast, setToast] = useState<string | null>(null);

  const handleSend = useCallback(async () => {
    const text = input.trim();
    if (!text) return;
    setInput("");
    await refreshDocument();
    sendMessage(text);
  }, [input, refreshDocument, sendMessage]);

  const handleSuggestion = useCallback(async (text: string) => {
    await refreshDocument();
    sendMessage(text);
  }, [refreshDocument, sendMessage]);

  const isEmpty = messages.length === 0 && !isStreaming;
  const hasDocument = isOfficeReady && !!documentText;
  const emptySuggestions = hasDocument ? DOC_SUGGESTIONS : GENERAL_SUGGESTIONS;

  if (!sessionsLoaded) return null;

  return (
    <div className="chat-page">
      {sessions.length > 0 && (
        <ChatTabs
          sessions={sessions}
          activeSessionId={activeSessionId}
          onSelect={switchSession}
          onClose={closeSession}
          onNew={newChat}
        />
      )}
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
