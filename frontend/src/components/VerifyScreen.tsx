import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from "react";

interface VerifyScreenProps {
  email: string;
  onVerify: (email: string, otp: string) => Promise<void>;
  onResend: (email: string) => Promise<void>;
  error: string | null;
  isLoading: boolean;
}

const OTP_LENGTH = 6;
const RESEND_COOLDOWN = 60;
const COOLDOWN_KEY = "clause-otp-cooldown-until";

function getRemainingCooldown(): number {
  try {
    const until = Number(localStorage.getItem(COOLDOWN_KEY) || 0);
    return Math.max(0, Math.ceil((until - Date.now()) / 1000));
  } catch { return 0; }
}

function setCooldownUntil() {
  try {
    localStorage.setItem(COOLDOWN_KEY, String(Date.now() + RESEND_COOLDOWN * 1000));
  } catch { /* ignore */ }
}

export function VerifyScreen({
  email,
  onVerify,
  onResend,
  error,
  isLoading,
}: VerifyScreenProps) {
  const [digits, setDigits] = useState<string[]>(Array(OTP_LENGTH).fill(""));
  const [cooldown, setCooldown] = useState(() => getRemainingCooldown() || RESEND_COOLDOWN);
  const [shake, setShake] = useState(false);
  const inputsRef = useRef<(HTMLInputElement | null)[]>([]);

  // Сохраняем cooldown при первом рендере (если свежий)
  useEffect(() => {
    if (getRemainingCooldown() === 0 && cooldown === RESEND_COOLDOWN) {
      setCooldownUntil();
    }
  }, []);

  // Обратный отсчёт для повторной отправки
  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => setCooldown((c) => c - 1), 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  // Шейк при ошибке
  useEffect(() => {
    if (error) {
      setShake(true);
      const timer = setTimeout(() => setShake(false), 400);
      return () => clearTimeout(timer);
    }
  }, [error]);

  const handleChange = useCallback(
    (index: number, value: string) => {
      // Поддержка вставки полного кода
      if (value.length > 1) {
        const pasted = value.replace(/\D/g, "").slice(0, OTP_LENGTH).split("");
        const newDigits = [...digits];
        for (let i = 0; i < pasted.length; i++) {
          newDigits[i] = pasted[i] ?? "";
        }
        setDigits(newDigits);
        const focusIdx = Math.min(pasted.length, OTP_LENGTH - 1);
        inputsRef.current[focusIdx]?.focus();

        if (pasted.length === OTP_LENGTH) {
          onVerify(email, newDigits.join(""));
        }
        return;
      }

      const digit = value.replace(/\D/g, "");
      const newDigits = [...digits];
      newDigits[index] = digit;
      setDigits(newDigits);

      if (digit && index < OTP_LENGTH - 1) {
        inputsRef.current[index + 1]?.focus();
      }

      // Автоотправка при заполнении всех полей
      if (digit && newDigits.every((d) => d)) {
        onVerify(email, newDigits.join(""));
      }
    },
    [digits, email, onVerify],
  );

  const handleKeyDown = useCallback(
    (index: number, e: KeyboardEvent<HTMLInputElement>) => {
      if (e.key === "Backspace" && !digits[index] && index > 0) {
        inputsRef.current[index - 1]?.focus();
      }
    },
    [digits],
  );

  const handleResend = async () => {
    if (cooldown > 0 || isLoading) return;
    await onResend(email);
    setCooldownUntil();
    setCooldown(RESEND_COOLDOWN);
  };

  return (
    <div className="auth-screen">
      <div className="auth-screen__content">
        <img src="/logo-full.svg" alt="Clause" className="auth-screen__logo" />

        <h2 className="verify-screen__title">Подтверждение email</h2>
        <p className="verify-screen__subtitle">
          Мы отправили код подтверждения на{" "}
          <strong>{email}</strong>
        </p>

        {error && <div className="auth-screen__error">{error}</div>}

        <div className="verify-screen__form">
          <div className={`verify-code-inputs ${shake ? "verify-code-inputs--shake" : ""}`}>
            {digits.map((digit, i) => (
              <input
                key={i}
                ref={(el) => { inputsRef.current[i] = el; }}
                type="text"
                inputMode="numeric"
                maxLength={OTP_LENGTH}
                className={`verify-code-input ${error ? "verify-code-input--error" : ""}`}
                value={digit}
                onChange={(e) => handleChange(i, e.target.value)}
                onKeyDown={(e) => handleKeyDown(i, e)}
                onFocus={(e) => e.target.select()}
                autoFocus={i === 0}
              />
            ))}
          </div>

          <button
            type="button"
            className="auth-btn auth-btn--primary"
            disabled={isLoading || digits.some((d) => !d)}
            onClick={() => onVerify(email, digits.join(""))}
          >
            {isLoading ? <span className="auth-btn__spinner" /> : "Подтвердить"}
          </button>
        </div>

        <button
          type="button"
          className={`verify-resend ${cooldown > 0 ? "verify-resend--disabled" : ""}`}
          onClick={handleResend}
          disabled={cooldown > 0 || isLoading}
        >
          {cooldown > 0
            ? `Отправить повторно (${cooldown}с)`
            : "Отправить код повторно"}
        </button>
      </div>
    </div>
  );
}
