import { useEffect, useRef, useState } from "react";

import { API_BASE } from "../config.js";

interface AuthScreenProps {
  onLogin: (provider: "yandex" | "google" | "email") => void;
  onEmailAuth?: (tokens: { accessToken: string; refreshToken: string; user?: { id: string; email: string; name: string | null; avatarUrl: string | null } }) => void;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function getPasswordStrength(pw: string): "weak" | "medium" | "strong" {
  const hasNumber = /\d/.test(pw);
  const hasMixed = /[a-z]/.test(pw) && /[A-Z]/.test(pw);
  if (pw.length >= 12 && hasNumber && hasMixed) return "strong";
  if (pw.length >= 8 && hasNumber) return "medium";
  return "weak";
}

const strengthLabels = { weak: "Слабый", medium: "Средний", strong: "Надёжный" } as const;

export function AuthScreen({ onLogin, onEmailAuth }: AuthScreenProps) {
  const [newsletter, setNewsletter] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [isSignUp, setIsSignUp] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [emailTouched, setEmailTouched] = useState(false);

  const emailRef = useRef<HTMLInputElement>(null);
  useEffect(() => { emailRef.current?.focus(); }, []);

  const emailError = emailTouched && email.length > 0 && !EMAIL_RE.test(email) ? "Некорректный email" : null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !EMAIL_RE.test(email)) { setError("Введите корректный email"); return; }
    if (password.length < 8) { setError("Пароль минимум 8 символов"); return; }
    if (isSignUp && !name.trim()) { setError("Введите имя"); return; }

    setError(null);
    setLoading(true);

    try {
      const endpoint = isSignUp ? "/api/auth/register" : "/api/auth/login";
      const body = isSignUp
        ? { email: email.trim(), password, name: name.trim(), newsletterConsent: newsletter }
        : { email: email.trim(), password };

      const res = await fetch(`${API_BASE}${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const data = await res.json().catch(() => { throw new Error("network"); });

      if (!res.ok) {
        setError(res.status === 409 ? "Этот email уже зарегистрирован" : res.status === 401 ? "Неверный email или пароль" : (data.error as string) || "Ошибка");
        return;
      }

      localStorage.setItem("clause-access-token", data.accessToken as string);
      localStorage.setItem("clause-refresh-token", data.refreshToken as string);
      onEmailAuth ? onEmailAuth(data as never) : window.location.reload();
    } catch {
      setError("Нет соединения с сервером");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-screen">
      <div className="auth-screen__content">
        {!(typeof Office !== "undefined" && Office.context?.host) && (
          <a href="https://getclause.ru" className="auth-screen__back-link">&larr; На главную</a>
        )}
        <img src="/logo-full.svg" alt="Clause" className="auth-screen__logo" />
        <p className="auth-screen__overline">Вторая пара глаз в каждом договоре</p>

        {error && <div className="auth-screen__error" aria-live="polite">{error}</div>}

        <form className="auth-screen__form" onSubmit={handleSubmit}>
          {isSignUp && (
            <div className="auth-field">
              <label className="auth-input__label">Имя</label>
              <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Имя" className="auth-input" disabled={loading} required autoComplete="name" />
            </div>
          )}
          <div className="auth-field">
            <label className="auth-input__label">Email</label>
            <input ref={emailRef} type="email" value={email} onChange={(e) => { setEmail(e.target.value); setError(null); }} onBlur={() => setEmailTouched(true)} placeholder="Email" className={`auth-input ${emailError ? "auth-input--error" : ""}`} disabled={loading} required autoComplete="email" />
            {emailError && <div className="auth-input__hint auth-input__hint--error">{emailError}</div>}
          </div>
          <div className="auth-field">
            <label className="auth-input__label">Пароль</label>
            <div className="auth-input-wrapper">
              <input type={showPassword ? "text" : "password"} value={password} onChange={(e) => { setPassword(e.target.value); setError(null); }} placeholder="Пароль" className="auth-input auth-input--with-toggle" disabled={loading} required autoComplete={isSignUp ? "new-password" : "current-password"} />
              <button type="button" className="auth-input__toggle" onClick={() => setShowPassword(!showPassword)} tabIndex={-1}>
                {showPassword ? <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg> : <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>}
              </button>
            </div>
            {password.length > 0 && password.length < 8 && <div className="auth-input__hint">Минимум 8 символов</div>}
            {isSignUp && password.length > 0 && (() => {
              const strength = getPasswordStrength(password);
              return (
                <div className="password-strength-row">
                  <div className={`password-strength password-strength--${strength}`} />
                  <span className={`password-strength-label password-strength-label--${strength}`}>{strengthLabels[strength]}</span>
                </div>
              );
            })()}
          </div>
          <button type="submit" className="auth-btn auth-btn--primary" disabled={loading}>
            {loading ? <span className="auth-btn__spinner" /> : isSignUp ? "Создать аккаунт" : "Войти"}
          </button>
        </form>

        <button type="button" className="auth-screen__switch" onClick={() => { setIsSignUp(!isSignUp); setError(null); }}>
          {isSignUp ? "Уже есть аккаунт? Войти" : "Нет аккаунта? Создать"}
        </button>

        <div className="auth-screen__divider"><span>или</span></div>

        <div className="auth-screen__oauth">
          <button type="button" className="auth-btn auth-btn--oauth" onClick={() => onLogin("yandex")} disabled={loading}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M13.32 7.67h-.98c-1.55 0-2.36.88-2.36 2.2 0 1.49.65 2.2 2.03 3.17l1.13.79-3.28 5.09H7.53l2.9-4.47c-1.72-1.3-2.69-2.52-2.69-4.44 0-2.55 1.78-4.34 4.63-4.34h2.62v13.25h-1.67V7.67z" fill="#FC3F1D"/></svg>
            <span>Войти через Яндекс</span>
          </button>
          <button type="button" className="auth-btn auth-btn--oauth" onClick={() => onLogin("google")} disabled={loading}>
            <svg width="20" height="20" viewBox="0 0 24 24"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18A10.96 10.96 0 001 12c0 1.77.42 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/></svg>
            <span>Войти через Google</span>
          </button>
        </div>

        {isSignUp && (
          <label className="auth-screen__newsletter">
            <input type="checkbox" checked={newsletter} onChange={(e) => setNewsletter(e.target.checked)} className="auth-screen__checkbox" />
            <span>Получать полезные материалы и обновления</span>
          </label>
        )}

        <p className="auth-screen__legal">
          Нажимая «Войти», вы принимаете{" "}
          <a href="https://getclause.ru/oferta" target="_blank" rel="noopener noreferrer">оферту</a>{" "}и{" "}
          <a href="https://getclause.ru/privacy" target="_blank" rel="noopener noreferrer">политику конфиденциальности</a>
        </p>
      </div>
    </div>
  );
}
