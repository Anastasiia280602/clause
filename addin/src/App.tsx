import { useState } from "react";
import "./App.css";
import { ChatHeader } from "./components/ChatHeader";
import { Composer } from "./components/Composer";
import { EmptyState } from "./components/EmptyState";
import { MessageList } from "./components/MessageList";
import { Toast } from "./components/Toast";
import { useChat } from "./hooks/useChat";
import { useTheme } from "./hooks/useTheme";

export function App() {
  const { messages, isStreaming, hasFirstToken, error, sendMessage, stopGeneration, resetChat } = useChat();
  const { theme, toggleTheme } = useTheme();
  const [input, setInput] = useState("");
  const [toast, setToast] = useState<string | null>(null);

  const handleSend = () => {
    const text = input.trim();
    if (!text) return;
    setInput("");
    sendMessage(text);
  };

  const handleSuggestion = (text: string) => {
    sendMessage(text);
  };

  const isEmpty = messages.length === 0 && !isStreaming;

  return (
    <div className="app">
      <ChatHeader onNewChat={resetChat} theme={theme} onToggleTheme={toggleTheme} />
      {isEmpty ? (
        <div className="app__center">
          <EmptyState onSuggestionClick={handleSuggestion} />
        </div>
      ) : (
        <MessageList
          messages={messages}
          isStreaming={isStreaming}
          hasFirstToken={hasFirstToken}
          onToast={setToast}
        />
      )}
      {error && (
        <div className="error-banner">
          <span>⚠ {error}</span>
        </div>
      )}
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
