import { useCallback, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { authClient } from "../lib/auth-client";

interface ResetPasswordScreenProps {
  onBack: () => void;
  error: string | null;
  isLoading: boolean;
}

type Step = "email" | "otp" | "done";
const OTP_LENGTH = 6;

export function ResetPasswordScreen({
  onBack,
  error: externalError,
  isLoading,
}: ResetPasswordScreenProps) {
  const [step, setStep] = useState<Step>("email");
  const [email, setEmail] = useState("");
  const [digits, setDigits] = useState<string[]>(Array(OTP_LENGTH).fill(""));
  const [newPassword, setNewPassword] = useState("");
  const [localError, setLocalError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const inputsRef = useRef<(HTMLInputElement | null)[]>([]);

  const error = localError || externalError;

  const handleSendOtp = async (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setLocalError(null);
    setLoading(true);
    try {
      const result = await authClient.emailOtp.sendVerificationOtp({
        email,
        type: "forget-password",
      });
      if (result.error) {
        setLocalError(result.error.message ?? "Не удалось отправить код");
        return;
      }
      setStep("otp");
    } finally {
      setLoading(false);
    }
  };

  const handleDigitChange = useCallback(
    (index: number, value: string) => {
      if (value.length > 1) {
        const pasted = value.replace(/\D/g, "").slice(0, OTP_LENGTH).split("");
        const newDigits = [...digits];
        for (let i = 0; i < pasted.length; i++) {
          newDigits[i] = pasted[i] ?? "";
        }
        setDigits(newDigits);
        const focusIdx = Math.min(pasted.length, OTP_LENGTH - 1);
        inputsRef.current[focusIdx]?.focus();
        return;
      }
      const digit = value.replace(/\D/g, "");
      const newDigits = [...digits];
      newDigits[index] = digit;
      setDigits(newDigits);
      if (digit && index < OTP_LENGTH - 1) {
        inputsRef.current[index + 1]?.focus();
      }
    },
    [digits],
  );

  const handleKeyDown = useCallback(
    (index: number, e: KeyboardEvent<HTMLInputElement>) => {
      if (e.key === "Backspace" && !digits[index] && index > 0) {
        inputsRef.current[index - 1]?.focus();
      }
    },
    [digits],
  );

  const handleResetPassword = async (e: FormEvent) => {
    e.preventDefault();
    const otp = digits.join("");
    if (otp.length !== OTP_LENGTH || !newPassword) return;
    setLocalError(null);
    setLoading(true);
    try {
      const result = await authClient.emailOtp.resetPassword({
        email,
        otp,
        password: newPassword,
      });
      if (result.error) {
        setLocalError(result.error.message ?? "Ошибка сброса пароля");
        return;
      }
      setStep("done");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-screen">
      <div className="auth-screen__content">
        <img src="/logo-full.svg" alt="Clause" className="auth-screen__logo" />

        <button type="button" className="auth-screen__back-link" onClick={onBack}>
          &larr; Назад ко входу
        </button>

        {error && <div className="auth-screen__error">{error}</div>}

        {step === "email" && (
          <>
            <h2 className="verify-screen__title">Сброс пароля</h2>
            <p className="verify-screen__subtitle">
              Введите email, и мы отправим код для сброса пароля.
            </p>
            <form className="auth-screen__form" onSubmit={handleSendOtp}>
              <input
                type="email"
                className="auth-input"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                required
                autoFocus
              />
              <button
                type="submit"
                className="auth-btn auth-btn--primary"
                disabled={loading || isLoading}
              >
                {loading ? <span className="auth-btn__spinner" /> : "Отправить код"}
              </button>
            </form>
          </>
        )}

        {step === "otp" && (
          <>
            <h2 className="verify-screen__title">Новый пароль</h2>
            <p className="verify-screen__subtitle">
              Введите код из письма на <strong>{email}</strong> и новый пароль.
            </p>
            <form className="auth-screen__form" onSubmit={handleResetPassword}>
              <div className="verify-code-inputs">
                {digits.map((digit, i) => (
                  <input
                    key={i}
                    ref={(el) => { inputsRef.current[i] = el; }}
                    type="text"
                    inputMode="numeric"
                    maxLength={OTP_LENGTH}
                    className="verify-code-input"
                    value={digit}
                    onChange={(e) => handleDigitChange(i, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(i, e)}
                    onFocus={(e) => e.target.select()}
                    autoFocus={i === 0}
                  />
                ))}
              </div>
              <input
                type="password"
                className="auth-input"
                placeholder="Новый пароль"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                autoComplete="new-password"
                required
                minLength={8}
              />
              <button
                type="submit"
                className="auth-btn auth-btn--primary"
                disabled={loading || isLoading || digits.some((d) => !d) || !newPassword}
              >
                {loading ? <span className="auth-btn__spinner" /> : "Сбросить пароль"}
              </button>
            </form>
          </>
        )}

        {step === "done" && (
          <>
            <h2 className="verify-screen__title">Пароль изменён</h2>
            <p className="verify-screen__subtitle">
              Теперь вы можете войти с новым паролем.
            </p>
            <button
              type="button"
              className="auth-btn auth-btn--primary"
              onClick={onBack}
            >
              Войти
            </button>
          </>
        )}
      </div>
    </div>
  );
}
