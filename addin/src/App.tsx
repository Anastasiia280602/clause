import { useState } from "react";
import { BrowserRouter, MemoryRouter, Routes, Route, Navigate } from "react-router-dom";
import { env } from "./lib/env";
import "./App.css";
import { AuthScreen } from "./components/AuthScreen";
import { AddinChat } from "./components/AddinChat";
import { LoadingScreen } from "./components/LoadingScreen";
import { VerifyScreen } from "./components/VerifyScreen";
import { useAuth } from "./hooks/useAuth";
import { useEnv } from "./hooks/useEnv";
import { AppLayout } from "./layouts/AppLayout";
import { SettingsPage } from "./pages/SettingsPage";
import { BillingPage } from "./pages/BillingPage";

export function App() {
  const { user, isLoading: isAuthLoading, login, loginWithEmail, logout } = useAuth();
  const { isReady: envReady } = useEnv();
  const [needsVerification, setNeedsVerification] = useState(false);
  const [verifyEmail, setVerifyEmail] = useState("");

  if (isAuthLoading || !envReady) return <LoadingScreen />;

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

  // Office.js перехватывает window.history — BrowserRouter ломается.
  // В add-in используем MemoryRouter, в браузере — BrowserRouter.
  const Router = env.isOffice ? MemoryRouter : BrowserRouter;
  const routerProps = env.isOffice ? { initialEntries: ["/chat"] } : {};

  if (!user) {
    return (
      <Router {...routerProps}>
        <Routes>
          <Route path="/login" element={<AuthScreen onLogin={login} onEmailAuth={handleEmailAuth} />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </Router>
    );
  }

  return (
    <Router {...routerProps}>
      <Routes>
        <Route element={<AppLayout user={user} logout={logout} />}>
          <Route path="/chat" element={<AddinChat user={user} logout={logout} />} />
          <Route path="/settings" element={<SettingsPage user={user} logout={logout} />} />
          <Route path="/billing" element={<BillingPage />} />
        </Route>
        <Route path="/login" element={<Navigate to="/chat" replace />} />
        <Route path="/" element={<Navigate to="/chat" replace />} />
        <Route path="*" element={<Navigate to="/chat" replace />} />
      </Routes>
    </Router>
  );
}
