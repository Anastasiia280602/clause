import { useCallback, useEffect, useState } from "react";

import { API_BASE } from "../config.js";
import { env } from "../lib/env.js";

interface User {
  id: string;
  email: string;
  name: string | null;
  avatarUrl: string | null;
}

export interface AuthState {
  user: User | null;
  isLoading: boolean;
  oauthPending: boolean;
  login: (provider: "yandex" | "google" | "email") => void;
  loginWithEmail: (data: { accessToken: string; refreshToken: string; user?: User }) => void;
  logout: () => void;
}

async function fetchMe(token: string): Promise<User | null> {
  try {
    const res = await fetch(`${API_BASE}/api/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

async function tryRefresh(): Promise<string | null> {
  const refreshToken = localStorage.getItem("clause-refresh-token");
  if (!refreshToken) return null;
  try {
    const res = await fetch(`${API_BASE}/api/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken, accessToken: localStorage.getItem("clause-access-token") || "" }),
    });
    if (!res.ok) return null;
    const data = await res.json();
    localStorage.setItem("clause-access-token", data.accessToken);
    localStorage.setItem("clause-refresh-token", data.refreshToken);
    return data.accessToken;
  } catch {
    return null;
  }
}

export function useAuth(): AuthState {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [oauthPending, setOauthPending] = useState(false);

  // Check auth on mount
  useEffect(() => {
    let cancelled = false;

    async function init() {
      let token = localStorage.getItem("clause-access-token");

      if (token) {
        const me = await fetchMe(token);
        if (me && !cancelled) {
          setUser(me);

          setIsLoading(false);
          return;
        }
        // Token expired, try refresh
        token = await tryRefresh();
        if (token && !cancelled) {
          const me = await fetchMe(token);
          if (me) {
            setUser(me);
            if (window.location.pathname === '/login') {
              window.history.replaceState({}, '', '/');
            }
            setIsLoading(false);
            return;
          }
        }
      }

      if (!cancelled) {
        localStorage.removeItem("clause-access-token");
        localStorage.removeItem("clause-refresh-token");
        setIsLoading(false);
      }
    }

    init();

    // Listen for forced logout from authFetch 401 handler
    const handleForcedLogout = () => {
      setUser(null);
    };
    window.addEventListener("clause-logout", handleForcedLogout);

    return () => { cancelled = true; window.removeEventListener("clause-logout", handleForcedLogout); };
  }, []);

  const login = useCallback(async (provider: "yandex" | "google" | "email") => {
    if (provider === "email") return;

    try {
      setOauthPending(true);

      // 1. Init auth session on backend
      const res = await fetch(`${API_BASE}/api/auth/init`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ provider }),
      });
      const { sessionId, authUrl } = await res.json();

      // 2. Open auth URL
      if (env.isOffice && typeof Office !== "undefined" && Office.context?.ui?.openBrowserWindow) {
        // Add-in: open in system browser, poll for result
        Office.context.ui.openBrowserWindow(authUrl);
      } else {
        // Browser: standard redirect (no popup, no polling)
        window.location.href = authUrl;
        return; // Don't start polling — backend callback will handle everything
      }

      // 3. Poll for completion (add-in only)
      const pollInterval = setInterval(async () => {
        try {
          const statusRes = await fetch(`${API_BASE}/api/auth/status/${sessionId}`);
          const data = await statusRes.json();

          if (data.status === "completed") {
            clearInterval(pollInterval);
            localStorage.setItem("clause-access-token", data.accessToken);
            localStorage.setItem("clause-refresh-token", data.refreshToken);
            const me = await fetchMe(data.accessToken);
            if (me) {
              setUser(me);
              if (window.location.pathname === '/login') {
                window.history.replaceState({}, '', '/');
              }
            }
            setOauthPending(false);
          } else if (data.status === "expired" || data.status === "not_found") {
            clearInterval(pollInterval);
            setOauthPending(false);
          }
        } catch {
          // Network error, keep polling
        }
      }, 2000);

      // Stop polling after 5 minutes
      setTimeout(() => {
        clearInterval(pollInterval);
        setOauthPending(false);
      }, 5 * 60 * 1000);
    } catch {
      setOauthPending(false);
    }
  }, []);

  const loginWithEmail = useCallback((data: { accessToken: string; refreshToken: string; user?: User }) => {
    localStorage.setItem("clause-access-token", data.accessToken);
    localStorage.setItem("clause-refresh-token", data.refreshToken);
    if (data.user) {
      setUser(data.user);
    } else {
      fetchMe(data.accessToken).then((me) => { if (me) setUser(me); });
    }
  }, []);

  const logout = useCallback(() => {
    const refreshToken = localStorage.getItem("clause-refresh-token");
    const accessToken = localStorage.getItem("clause-access-token");
    // Мгновенный logout — не ждём сервер
    localStorage.removeItem("clause-access-token");
    localStorage.removeItem("clause-refresh-token");
    setUser(null);
    // Фоновый запрос (с accessToken чтобы backend не сканировал всю БД)
    fetch(`${API_BASE}/api/auth/logout`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken, accessToken: accessToken || "" }),
    }).catch(() => {});
  }, []);

  return { user, isLoading, oauthPending, login, loginWithEmail, logout };
}
