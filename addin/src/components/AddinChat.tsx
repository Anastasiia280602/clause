/**
 * @deprecated This component is kept for reference only.
 * The new UI uses ChatPage instead.
 */

import { useState } from "react";
import { Composer } from "./Composer";
import { MessageList } from "./MessageList";
import { SuggestedPrompts } from "./SuggestedPrompts";
import { Toast } from "./Toast";
import { useChat } from "../hooks/useChat";
import { useDocumentHash } from "../hooks/useDocumentHash";

interface AddinChatProps {
  user: { id: string; email: string; name: string | null; avatarUrl: string | null };
  logout: () => void;
}

export function AddinChat(_props: AddinChatProps) {
  const { documentHash, documentTitle, documentText, refreshDocument } = useDocumentHash();
  const { messages, suggestions, isStreaming, hasFirstToken, toolStatus, error, sendMessage, stopGeneration } = useChat({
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

  const isEmpty = messages.length === 0 && !isStreaming;

  return (
    <div className="app">
      {isEmpty ? (
        <div className="app__center">
          <p>Спросите что угодно о документе</p>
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
