import { useState } from "react";
import { BrowserRouter, MemoryRouter, Routes, Route, Navigate } from "react-router-dom";
import { env } from "./lib/env";
import "./App.css";
import { useEnv } from "./hooks/useEnv";
import { useAuth } from "./hooks/useAuth";
import { LoadingScreen } from "./components/LoadingScreen";
import { AuthScreen } from "./components/AuthScreen";
import { VerifyScreen } from "./components/VerifyScreen";
import { ResetPasswordScreen } from "./components/ResetPasswordScreen";
import { AppLayout } from "./layouts/AppLayout";
import { ChatPage } from "./pages/ChatPage";
import { InstallPage } from "./pages/InstallPage";
import { AccountPage } from "./pages/AccountPage";

export function App() {
  const { isReady } = useEnv();
  const auth = useAuth() as ReturnType<typeof useAuth> & { pendingEmail?: string };
  const [showResetPassword, setShowResetPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isReady || auth.isLoading) return <LoadingScreen />;

  if (auth.needsVerification && auth.pendingEmail) {
    return (
      <VerifyScreen
        email={auth.pendingEmail}
        onVerify={async (email, otp) => {
          setIsSubmitting(true);
          try { await auth.verifyEmail(email, otp); } finally { setIsSubmitting(false); }
        }}
        onResend={async (email) => {
          await auth.sendVerificationOtp(email);
        }}
        error={auth.error}
        isLoading={isSubmitting}
      />
    );
  }

  if (!auth.isAuthenticated) {
    if (showResetPassword) {
      return (
        <ResetPasswordScreen
          onBack={() => setShowResetPassword(false)}
          error={auth.error}
          isLoading={isSubmitting}
        />
      );
    }

    return (
      <AuthScreen
        onLogin={async (email, password) => {
          setIsSubmitting(true);
          try { await auth.loginWithEmail(email, password); } finally { setIsSubmitting(false); }
        }}
        onRegister={async (data) => {
          setIsSubmitting(true);
          try { await auth.registerWithEmail(data); } finally { setIsSubmitting(false); }
        }}
        onOAuth={auth.loginWithOAuth}
        onResetPassword={() => setShowResetPassword(true)}
        error={auth.error}
        isLoading={isSubmitting}
      />
    );
  }

  const Router = env.isOffice ? MemoryRouter : BrowserRouter;
  const routerProps = env.isOffice ? { initialEntries: ["/chat"] } : {};

  return (
    <Router {...routerProps}>
      <Routes>
        <Route element={<AppLayout user={auth.user} onLogout={auth.logout} />}>
          <Route path="/chat" element={<ChatPage userName={auth.user?.name ?? null} />} />
          <Route path="/install" element={<InstallPage />} />
          <Route path="/account" element={<AccountPage user={auth.user} onLogout={auth.logout} />} />
        </Route>
        <Route path="*" element={<Navigate to="/chat" replace />} />
      </Routes>
    </Router>
  );
}
