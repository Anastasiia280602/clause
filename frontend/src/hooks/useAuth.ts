import { useCallback, useRef, useState } from "react";
import { authClient } from "../lib/auth-client";
import { env } from "../lib/env";
import { API_BASE } from "../config";

const BEARER_TOKEN_KEY = "bearer_token";
const PENDING_VERIFICATION_KEY = "clause-pending-verification";

interface User {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  emailVerified: boolean;
}

interface UseAuthOptions {
  /** Callback для OAuth в add-in (polling реализуется отдельно) */
  onAddinOAuth?: (provider: string) => void;
}

interface UseAuthReturn {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  needsVerification: boolean;
  loginWithEmail: (email: string, password: string) => Promise<void>;
  registerWithEmail: (data: {
    name: string;
    email: string;
    password: string;
    newsletterConsent: boolean;
  }) => Promise<void>;
  loginWithOAuth: (provider: "google" | "yandex") => Promise<void>;
  logout: () => Promise<void>;
  verifyEmail: (email: string, otp: string) => Promise<void>;
  sendVerificationOtp: (email: string) => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  error: string | null;
}

function saveBearerToken(token: string) {
  try {
    localStorage.setItem(BEARER_TOKEN_KEY, token);
  } catch {
    // ignore
  }
}

function clearBearerToken() {
  try {
    localStorage.removeItem(BEARER_TOKEN_KEY);
  } catch {
    // ignore
  }
}

function setPendingVerification(email: string) {
  try {
    localStorage.setItem(PENDING_VERIFICATION_KEY, email);
  } catch {
    // ignore
  }
}

function getPendingVerification(): string | null {
  try {
    return localStorage.getItem(PENDING_VERIFICATION_KEY);
  } catch {
    return null;
  }
}

function clearPendingVerification() {
  try {
    localStorage.removeItem(PENDING_VERIFICATION_KEY);
  } catch {
    // ignore
  }
}

export function useAuth(_options?: UseAuthOptions): UseAuthReturn {
  const session = authClient.useSession();
  const [error, setError] = useState<string | null>(null);
  const [pendingEmail, setPendingEmail] = useState<string | null>(
    getPendingVerification,
  );

  const user = (session.data?.user as User | undefined) ?? null;
  const isLoading = session.isPending;
  const isAuthenticated = !!user;
  const needsVerification = !!pendingEmail && !isAuthenticated;

  const loginWithEmail = useCallback(
    async (email: string, password: string) => {
      setError(null);
      const result = await authClient.signIn.email({
        email,
        password,
        fetchOptions: env.isOffice
          ? {
              headers: { "x-request-token": "true" },
              onResponse(ctx) {
                const token = ctx.response.headers.get("set-auth-token");
                if (token) saveBearerToken(token);
              },
            }
          : undefined,
      });

      if (result.error) {
        setError(result.error.message ?? "Ошибка входа");
        return;
      }
    },
    [],
  );

  const registerWithEmail = useCallback(
    async (data: {
      name: string;
      email: string;
      password: string;
      newsletterConsent: boolean;
    }) => {
      setError(null);
      const result = await authClient.signUp.email({
        name: data.name,
        email: data.email,
        password: data.password,
        newsletterConsent: data.newsletterConsent,
      } as Parameters<typeof authClient.signUp.email>[0]);

      if (result.error) {
        setError(result.error.message ?? "Ошибка регистрации");
        return;
      }

      // Явно отправляем OTP (backend auto-send отключён — надёжнее контролировать с фронта)
      const otpResult = await authClient.emailOtp.sendVerificationOtp({
        email: data.email,
        type: "email-verification",
      });

      if (otpResult.error) {
        // Логируем, но не блокируем — пользователь сможет нажать "Отправить повторно"
        console.error("Failed to send verification OTP:", otpResult.error.message);
      }

      setPendingEmail(data.email);
      setPendingVerification(data.email);
    },
    [],
  );

  // Ref для стабильного доступа к session.refetch() внутри setInterval
  const sessionRef = useRef(session);
  sessionRef.current = session;

  const pollTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const loginWithOAuth = useCallback(
    async (provider: "google" | "yandex") => {
      setError(null);

      if (env.isOffice) {
        // Add-in: открываем системный браузер + polling
        try {
          const initRes = await fetch(`${API_BASE}/api/addin-auth/init`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ provider }),
          });
          if (!initRes.ok) throw new Error("Не удалось начать авторизацию");
          const { sessionCode, authUrl } = await initRes.json();

          // Открываем системный браузер
          if (typeof Office !== "undefined" && Office.context?.ui) {
            Office.context.ui.openBrowserWindow(authUrl);
          } else {
            window.open(authUrl, "_blank");
          }

          // Polling каждые 2 сек, таймаут 5 мин
          const startTime = Date.now();
          const maxWait = 5 * 60 * 1000;

          if (pollTimerRef.current) clearInterval(pollTimerRef.current);

          pollTimerRef.current = setInterval(async () => {
            if (Date.now() - startTime > maxWait) {
              if (pollTimerRef.current) clearInterval(pollTimerRef.current);
              pollTimerRef.current = null;
              setError("Время авторизации истекло. Попробуйте снова.");
              return;
            }

            try {
              const pollRes = await fetch(`${API_BASE}/api/addin-auth/poll?code=${sessionCode}`);
              if (!pollRes.ok) return;
              const data = await pollRes.json();

              if (data.status === "completed" && data.token) {
                if (pollTimerRef.current) clearInterval(pollTimerRef.current);
                pollTimerRef.current = null;
                saveBearerToken(data.token);
                // Обновляем сессию (используем ref чтобы не зависеть от closure)
                sessionRef.current.refetch();
              }
            } catch {
              // Продолжаем polling
            }
          }, 2000);
        } catch (err) {
          setError(err instanceof Error ? err.message : "Ошибка OAuth");
        }
        return;
      }

      // В браузере — стандартный редирект
      await authClient.signIn.social({
        provider,
        callbackURL: window.location.origin + "/chat",
      });
    },
    [],
  );

  const logout = useCallback(async () => {
    setError(null);
    await authClient.signOut();
    clearBearerToken();
    clearPendingVerification();
    setPendingEmail(null);
    // Чистим кэш чатов чтобы следующий пользователь не видел чужие сообщения
    try {
      const keys = Object.keys(localStorage).filter(k => k.startsWith("clause-chat-"));
      for (const k of keys) localStorage.removeItem(k);
    } catch { /* ignore */ }
  }, []);

  const verifyEmail = useCallback(async (email: string, otp: string) => {
    setError(null);
    const result = await authClient.emailOtp.verifyEmail({
      email,
      otp,
      fetchOptions: env.isOffice
        ? {
            headers: { "x-request-token": "true" },
            onResponse(ctx) {
              const token = ctx.response.headers.get("set-auth-token");
              if (token) saveBearerToken(token);
            },
          }
        : undefined,
    });

    if (result.error) {
      setError(result.error.message ?? "Неверный код");
      return;
    }

    clearPendingVerification();
    setPendingEmail(null);

    // В аддине после верификации обновляем сессию с новым bearer-токеном
    if (env.isOffice) {
      sessionRef.current.refetch();
    }
  }, []);

  const sendVerificationOtp = useCallback(async (email: string) => {
    setError(null);
    const result = await authClient.emailOtp.sendVerificationOtp({
      email,
      type: "email-verification",
    });

    if (result.error) {
      setError(result.error.message ?? "Не удалось отправить код");
    }
  }, []);

  const resetPassword = useCallback(async (email: string) => {
    setError(null);
    const result = await authClient.emailOtp.sendVerificationOtp({
      email,
      type: "forget-password",
    });

    if (result.error) {
      setError(result.error.message ?? "Не удалось отправить ссылку");
    }
  }, []);

  return {
    user,
    isLoading,
    isAuthenticated,
    needsVerification,
    loginWithEmail,
    registerWithEmail,
    loginWithOAuth,
    logout,
    verifyEmail,
    sendVerificationOtp,
    resetPassword,
    error,
    /** Email ожидающий подтверждения */
    ...(pendingEmail ? { pendingEmail } : {}),
  } as UseAuthReturn & { pendingEmail?: string };
}
