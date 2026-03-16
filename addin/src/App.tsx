import { useState } from "react";
import "./App.css";
import { AuthScreen } from "./components/AuthScreen";
import { AddinChat } from "./components/AddinChat";
import { LoadingScreen } from "./components/LoadingScreen";
import { VerifyScreen } from "./components/VerifyScreen";
import { useAuth } from "./hooks/useAuth";

export function App() {
  const { user, isLoading: isAuthLoading, login, loginWithEmail, logout } = useAuth();
  const [needsVerification, setNeedsVerification] = useState(false);
  const [verifyEmail, setVerifyEmail] = useState("");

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

  // Not authenticated
  if (!user) {
    return <AuthScreen onLogin={login} onEmailAuth={handleEmailAuth} />;
  }

  // Authenticated
  return <AddinChat user={user} logout={logout} />;
}
