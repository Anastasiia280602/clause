import { useState } from "react";
import { useChat } from "../hooks/useChat";
import { useDocumentHash } from "../hooks/useDocumentHash";
import { MessageList } from "../components/MessageList";
import { Composer } from "../components/Composer";
import { SuggestedPrompts } from "../components/SuggestedPrompts";
import { Toast } from "../components/Toast";

const DOC_SUGGESTIONS = [
  "Проверь реквизиты",
  "Найди проблемы и риски",
  "Объясни условия",
];

const GENERAL_SUGGESTIONS = [
  "Как составить претензию?",
  "Сроки исковой давности",
];

export function ChatPage() {
  const { documentHash, documentTitle, documentText, isOfficeReady, refreshDocument } = useDocumentHash();
  const { messages, suggestions, isStreaming, hasFirstToken, toolStatus, error, sendMessage, stopGeneration, resetChat } = useChat({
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
  const hasDocument = isOfficeReady && !!documentText;
  const emptySuggestions = hasDocument ? DOC_SUGGESTIONS : GENERAL_SUGGESTIONS;

  return (
    <div className="chat-page">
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
        <>
        {messages.length > 0 && (
          <button type="button" className="chat-page__new-chat" onClick={resetChat}>
            + Новый чат
          </button>
        )}
        <MessageList
          messages={messages}
          isStreaming={isStreaming}
          hasFirstToken={hasFirstToken}
          toolStatus={toolStatus}
          onToast={setToast}
        />
        </>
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
