import { useCallback, useEffect, useRef, useState } from "react";

import { API_BASE } from "../config.js";

interface VerifyScreenProps {
  email: string;
  accessToken: string;
  onVerified: () => void;
}

function maskEmail(email: string): string {
  const [local, domain] = email.split("@");
  if (!local || !domain) return email;
  const visible = local.slice(0, 2);
  return `${visible}***@${domain}`;
}

export function VerifyScreen({ email, accessToken, onVerified }: VerifyScreenProps) {
  const [digits, setDigits] = useState(["", "", "", ""]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [resendTimer, setResendTimer] = useState(60);
  const [shaking, setShaking] = useState(false);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Auto-focus first input
  useEffect(() => {
    inputRefs.current[0]?.focus();
  }, []);

  // Resend countdown
  useEffect(() => {
    if (resendTimer <= 0) return;
    const id = setInterval(() => setResendTimer((t) => t - 1), 1000);
    return () => clearInterval(id);
  }, [resendTimer]);

  const submit = useCallback(async (code: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API_BASE}/api/auth/verify`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({ code }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        onVerified();
      } else {
        setError((data as { error?: string }).error || "Ошибка проверки кода");
        setShaking(true);
        setTimeout(() => setShaking(false), 500);
        // Clear inputs
        setDigits(["", "", "", ""]);
        setTimeout(() => inputRefs.current[0]?.focus(), 100);
      }
    } catch {
      setError("Нет соединения с сервером");
    } finally {
      setLoading(false);
    }
  }, [accessToken, onVerified]);

  const handleChange = (index: number, value: string) => {
    // Only digits
    const digit = value.replace(/\D/g, "").slice(-1);
    const next = [...digits];
    next[index] = digit;
    setDigits(next);
    setError(null);

    if (digit && index < 3) {
      inputRefs.current[index + 1]?.focus();
    }

    // Auto-submit when all filled
    if (digit && index === 3 && next.every((d) => d)) {
      submit(next.join(""));
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === "Backspace" && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    const text = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 4);
    if (text.length === 4) {
      e.preventDefault();
      const next = text.split("");
      setDigits(next);
      inputRefs.current[3]?.focus();
      submit(text);
    }
  };

  const handleResend = async () => {
    if (resendTimer > 0) return;
    try {
      await fetch(`${API_BASE}/api/auth/resend-code`, {
        method: "POST",
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      setResendTimer(60);
      setError(null);
    } catch {
      setError("Не удалось отправить код");
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const code = digits.join("");
    if (code.length === 4) {
      submit(code);
    }
  };

  return (
    <div className="auth-screen">
      <div className="auth-screen__content">
        <img src="/logo-c.svg" alt="Clause" className="auth-screen__logo" />
        <h2 className="verify-screen__title">Подтвердите email</h2>
        <p className="verify-screen__subtitle">
          Мы отправили код на<br />{maskEmail(email)}
        </p>

        {error && <div className="auth-screen__error" aria-live="polite">{error}</div>}

        <form className="verify-screen__form" onSubmit={handleSubmit}>
          <div className={`verify-code-inputs ${shaking ? "verify-code-inputs--shake" : ""}`}>
            {digits.map((digit, i) => (
              <input
                key={i}
                ref={(el) => { inputRefs.current[i] = el; }}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={digit}
                onChange={(e) => handleChange(i, e.target.value)}
                onKeyDown={(e) => handleKeyDown(i, e)}
                onPaste={i === 0 ? handlePaste : undefined}
                className={`verify-code-input ${error ? "verify-code-input--error" : ""}`}
                disabled={loading}
                autoComplete="one-time-code"
              />
            ))}
          </div>

          <button type="submit" className="auth-btn auth-btn--primary" disabled={loading || digits.some((d) => !d)}>
            {loading ? <span className="auth-btn__spinner" /> : "Подтвердить"}
          </button>
        </form>

        <button
          type="button"
          className={`verify-resend ${resendTimer > 0 ? "verify-resend--disabled" : ""}`}
          onClick={handleResend}
          disabled={resendTimer > 0}
        >
          {resendTimer > 0 ? `Отправить повторно (${resendTimer}с)` : "Отправить код повторно"}
        </button>
      </div>
    </div>
  );
}
