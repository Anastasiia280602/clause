import { useState } from "react";
import { useChat } from "../hooks/useChat";
import { useDocumentHash } from "../hooks/useDocumentHash";
import { MessageList } from "../components/MessageList";
import { Composer } from "../components/Composer";
import { SuggestedPrompts } from "../components/SuggestedPrompts";
import { Toast } from "../components/Toast";

interface ChatPageProps {
  user: { id: string; email: string; name: string | null; avatarUrl: string | null };
}

const DEFAULT_SUGGESTIONS = [
  "Проверь риски в этом договоре",
  "Найди проблемы с реквизитами",
  "Объясни ключевые условия",
];

export function ChatPage({ user }: ChatPageProps) {
  const { documentHash, documentTitle, documentText, isOfficeReady, refreshDocument } = useDocumentHash();
  const { messages, suggestions, isStreaming, hasFirstToken, toolStatus, error, sendMessage, stopGeneration } = useChat({
    documentText: isOfficeReady ? documentText : "",
    documentTitle: isOfficeReady ? documentTitle : "",
    storageKey: isOfficeReady ? documentHash : "browser-chat",
  });

  const [input, setInput] = useState("");
  const [toast, setToast] = useState<string | null>(null);

  const handleSend = async () => {
    const text = input.trim();
    if (!text) return;
    setInput("");
    await refreshDocument();
    sendMessage(text);
  };

  const handleSuggestion = async (text: string) => {
    await refreshDocument();
    sendMessage(text);
  };

  const isEmpty = messages.length === 0 && !isStreaming;

  return (
    <div className="chat-page">
      {isEmpty ? (
        <div className="chat-page__empty">
          <div className="chat-page__welcome">
            <span className="chat-page__spark">&#10022;</span>
            <h1 className="chat-page__title">
              {user.name ? `${user.name}, спросите` : "Спросите"} что угодно о документе
            </h1>
            <p className="chat-page__subtitle">
              Clause проанализирует договор и ответит на ваши вопросы
            </p>
          </div>
          <div className="chat-page__suggestions">
            {DEFAULT_SUGGESTIONS.map((text) => (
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
      {toast && <Toast message={toast} onDismiss={() => setToast(null)} />}
    </div>
  );
}
