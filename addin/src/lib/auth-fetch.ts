import { API_BASE } from "../config.js";

/**
 * Fetch wrapper that adds Authorization header and handles 401 with token refresh.
 * Drop-in replacement for fetch() for authenticated API calls.
 */
export async function authFetch(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  const token = localStorage.getItem("clause-access-token");

  const headers = new Headers(init?.headers);
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const res = await fetch(input, { ...init, headers });

  if (res.status === 401 && token) {
    // Try to refresh
    const newToken = await tryRefreshToken();
    if (newToken) {
      headers.set("Authorization", `Bearer ${newToken}`);
      return fetch(input, { ...init, headers });
    }
    // Refresh failed — clear tokens
    clearTokens();
  }

  return res;
}

async function tryRefreshToken(): Promise<string | null> {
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

function clearTokens() {
  localStorage.removeItem("clause-access-token");
  localStorage.removeItem("clause-refresh-token");
  // Trigger re-render in useAuth by dispatching a storage event
  window.dispatchEvent(new Event("clause-logout"));
}
