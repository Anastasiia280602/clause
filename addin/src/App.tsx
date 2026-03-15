import { useState } from "react";
import "./App.css";
import { AuthScreen } from "./components/AuthScreen";
import { ChatHeader } from "./components/ChatHeader";
import { Composer } from "./components/Composer";
import { EmptyState } from "./components/EmptyState";
import { LoadingScreen } from "./components/LoadingScreen";
import { MessageList } from "./components/MessageList";
import { SuggestedPrompts } from "./components/SuggestedPrompts";
import { Toast } from "./components/Toast";
import { VerifyScreen } from "./components/VerifyScreen";
import { useAuth } from "./hooks/useAuth";
import { useChat } from "./hooks/useChat";
import { useDocumentHash } from "./hooks/useDocumentHash";
import { useTheme } from "./hooks/useTheme";

export function App() {
  const { user, isLoading: isAuthLoading, login, loginWithEmail, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [needsVerification, setNeedsVerification] = useState(false);
  const [verifyEmail, setVerifyEmail] = useState("");

  const isLoginRoute = window.location.pathname.startsWith('/login');

  if (isAuthLoading) return <LoadingScreen />;

  const handleEmailAuth = (data: { accessToken: string; refreshToken: string; user?: { id: string; email: string; name: string | null; avatarUrl: string | null }; requiresVerification?: boolean }) => {
    loginWithEmail(data);
    if (data.requiresVerification) {
      setNeedsVerification(true);
      setVerifyEmail(data.user?.email || "");
    }
  };

  // Show verify screen
  if (needsVerification && user) {
    const token = localStorage.getItem("clause-access-token") || "";
    return (
      <VerifyScreen
        email={verifyEmail || user.email}
        accessToken={token}
        onVerified={() => setNeedsVerification(false)}
      />
    );
  }

  // /login route: show auth if not logged in, redirect to /addin if logged in
  if (isLoginRoute) {
    if (user) {
      window.location.href = '/addin/';
      return <LoadingScreen />;
    }
    return <AuthScreen onLogin={login} onEmailAuth={handleEmailAuth} />;
  }

  // Normal add-in flow
  if (!user) return <AuthScreen onLogin={login} onEmailAuth={handleEmailAuth} />;

  return <AuthenticatedApp user={user} logout={logout} theme={theme} toggleTheme={toggleTheme} />;
}

function AuthenticatedApp({ user, logout, theme, toggleTheme }: {
  user: { id: string; email: string; name: string | null; avatarUrl: string | null };
  logout: () => void;
  theme: "light" | "dark";
  toggleTheme: () => void;
}) {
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
    // Refresh document before sending — detects if user switched documents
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
      <ChatHeader onNewChat={resetChat} theme={theme} onToggleTheme={toggleTheme} onLogout={logout} userName={user.name} />
      {isEmpty ? (
        <div className="app__center">
          <EmptyState onSuggestionClick={handleSuggestion} documentTitle={documentTitle} isOfficeReady={isOfficeReady} userName={user.name} />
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
          <span>⚠ {error}</span>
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
