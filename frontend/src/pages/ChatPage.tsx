import { useState, useCallback, type ReactNode } from "react";
import { useChat } from "../hooks/useChat";
import { useDocumentHash } from "../hooks/useDocumentHash";
import { MessageList } from "../components/MessageList";
import { Composer } from "../components/Composer";
import { SuggestedPrompts } from "../components/SuggestedPrompts";
import { Toast } from "../components/Toast";
import { ChatTabs } from "../components/ChatTabs";
import { IconScales, IconDocSearch, IconShield, IconContract } from "../components/SketchIcons";

interface Suggestion {
  icon: ReactNode;
  text: string;
}

const DOC_SUGGESTIONS: Suggestion[] = [
  { icon: <IconScales />, text: "Расскажи, что ты умеешь?" },
  { icon: <IconDocSearch />, text: "Проверь реквизиты сторон" },
  { icon: <IconShield />, text: "Найди риски и проблемы" },
  { icon: <IconContract />, text: "Объясни ключевые условия" },
];

const GENERAL_SUGGESTIONS: Suggestion[] = [
  { icon: <IconScales />, text: "Расскажи, что ты умеешь?" },
  { icon: <IconContract />, text: "Какие условия договора аренды?" },
  { icon: <IconShield />, text: "Чем отличается неустойка от штрафа?" },
  { icon: <IconDocSearch />, text: "На что смотреть в договоре поставки?" },
];

interface ChatPageProps {
  userName?: string | null;
}

export function ChatPage({ userName }: ChatPageProps) {
  const { documentTitle, documentText, isOfficeReady, refreshDocument } = useDocumentHash();
  const {
    sessions,
    activeSessionId,
    sessionsLoaded,
    openTabs,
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
    closeTab,
    deleteSession,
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

  const firstName = userName?.split(" ")[0] ?? null;

  if (!sessionsLoaded) return null;

  return (
    <div className="chat-page">
      <ChatTabs
        openTabs={openTabs}
        allSessions={sessions}
        activeSessionId={activeSessionId}
        onSelect={switchSession}
        onClose={closeTab}
        onNew={newChat}
        onDelete={deleteSession}
      />
      {isEmpty ? (
        <div className="chat-page__empty">
          <p className="chat-page__cta">Задайте любой вопрос по российскому праву</p>
          <div className="chat-page__welcome">
            <h1 className="chat-page__title">
              <span className="highlight-marker">{firstName ? `Приветствую, ${firstName}!` : "Приветствую!"}</span>
            </h1>
            <p className="chat-page__title-sub">
              <span className="highlight-marker">Чем могу помочь?</span>
            </p>
          </div>
          <p className="chat-page__examples-label">Примеры вопросов:</p>
          <div className="chat-page__suggestion-grid">
            {emptySuggestions.map((item) => (
              <button
                key={item.text}
                type="button"
                className="chat-page__suggestion-card"
                onClick={() => handleSuggestion(item.text)}
              >
                <span className="chat-page__suggestion-icon">{item.icon}</span>
                <span className="chat-page__suggestion-text">{item.text}</span>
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
