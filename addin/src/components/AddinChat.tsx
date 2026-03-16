import { useState } from "react";
import { ChatHeader } from "./ChatHeader";
import { Composer } from "./Composer";
import { EmptyState } from "./EmptyState";
import { InstallGuide } from "./InstallGuide";
import { MessageList } from "./MessageList";
import { SuggestedPrompts } from "./SuggestedPrompts";
import { Toast } from "./Toast";
import { useChat } from "../hooks/useChat";
import { useDocumentHash } from "../hooks/useDocumentHash";
import { useTheme } from "../hooks/useTheme";

interface AddinChatProps {
  user: { id: string; email: string; name: string | null; avatarUrl: string | null };
  logout: () => void;
}

export function AddinChat({ user, logout }: AddinChatProps) {
  const { theme, toggleTheme } = useTheme();
  const { documentHash, documentTitle, documentText, isOfficeReady, refreshDocument } = useDocumentHash();
  const { messages, suggestions, isStreaming, hasFirstToken, toolStatus, error, sendMessage, stopGeneration, resetChat } = useChat({
    documentText,
    documentTitle,
    storageKey: documentHash,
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

  if (!isOfficeReady) {
    return (
      <div className="app">
        <ChatHeader onNewChat={resetChat} theme={theme} onToggleTheme={toggleTheme} onLogout={logout} userName={user.name} />
        <InstallGuide />
      </div>
    );
  }

  const isEmpty = messages.length === 0 && !isStreaming;

  return (
    <div className="app">
      <ChatHeader onNewChat={resetChat} theme={theme} onToggleTheme={toggleTheme} onLogout={logout} userName={user.name} />
      {isEmpty ? (
        <div className="app__center">
          <EmptyState onSuggestionClick={handleSuggestion} documentTitle={documentTitle} userName={user.name} />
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
