import { BrowserRouter, MemoryRouter, Routes, Route, Navigate } from "react-router-dom";
import { env } from "./lib/env";
import "./App.css";
import { useAuth } from "./hooks/useAuth";
import { useEnv } from "./hooks/useEnv";
import { AuthScreen } from "./components/AuthScreen";
import { LoadingScreen } from "./components/LoadingScreen";
import { AppLayout } from "./layouts/AppLayout";
import { ChatPage } from "./pages/ChatPage";
import { InstallPage } from "./pages/InstallPage";
import { AccountPage } from "./pages/AccountPage";

export function App() {
  const auth = useAuth();
  const { isReady } = useEnv();

  if (auth.isLoading || !isReady) return <LoadingScreen />;
  if (!auth.user) return <AuthScreen onLogin={auth.login} onEmailAuth={auth.loginWithEmail} />;

  const Router = env.isOffice ? MemoryRouter : BrowserRouter;
  const routerProps = env.isOffice ? { initialEntries: ["/chat"] } : {};

  return (
    <Router {...routerProps}>
      <Routes>
        <Route element={<AppLayout user={auth.user} logout={auth.logout} />}>
          <Route path="/chat" element={<ChatPage user={auth.user} />} />
          <Route path="/install" element={<InstallPage />} />
          <Route path="/account" element={<AccountPage user={auth.user} logout={auth.logout} />} />
        </Route>
        <Route path="*" element={<Navigate to="/chat" replace />} />
      </Routes>
    </Router>
  );
}
