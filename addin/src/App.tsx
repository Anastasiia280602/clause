import { useState } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import "./App.css";
import { AuthScreen } from "./components/AuthScreen";
import { AddinChat } from "./components/AddinChat";
import { LoadingScreen } from "./components/LoadingScreen";
import { VerifyScreen } from "./components/VerifyScreen";
import { useAuth } from "./hooks/useAuth";
import { AddinLayout } from "./layouts/AddinLayout";
import { DashboardLayout } from "./layouts/DashboardLayout";
import { DashboardHome } from "./pages/DashboardHome";
import { DashboardSettings } from "./pages/DashboardSettings";
import { DashboardBilling } from "./pages/DashboardBilling";
import { getIsOfficeHost } from "./lib/office-context";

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
    return (
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<AuthScreen onLogin={login} onEmailAuth={handleEmailAuth} />} />
          <Route path="*" element={<Navigate to="/login" />} />
        </Routes>
      </BrowserRouter>
    );
  }

  // Authenticated
  const defaultRoute = getIsOfficeHost() ? "/addin/" : "/dashboard";

  return (
    <BrowserRouter>
      <Routes>
        {/* Add-in routes (320px task pane) */}
        <Route path="/addin/*" element={<AddinLayout><AddinChat user={user} logout={logout} /></AddinLayout>} />

        {/* Dashboard routes (full-width) */}
        <Route path="/dashboard" element={<DashboardLayout><DashboardHome /></DashboardLayout>} />
        <Route path="/dashboard/settings" element={<DashboardLayout><DashboardSettings /></DashboardLayout>} />
        <Route path="/dashboard/billing" element={<DashboardLayout><DashboardBilling /></DashboardLayout>} />

        {/* Login → redirect based on context */}
        <Route path="/login" element={<Navigate to={defaultRoute} />} />

        {/* Root → redirect */}
        <Route path="/" element={<Navigate to={defaultRoute} />} />
        <Route path="*" element={<Navigate to="/dashboard" />} />
      </Routes>
    </BrowserRouter>
  );
}
