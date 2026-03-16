import { IconSend, IconStop } from "./Icons";
import { useCallback, useEffect, useRef } from "react";

interface ComposerProps {
  value: string;
  onChange: (value: string) => void;
  onSend: () => void;
  onStop: () => void;
  isStreaming: boolean;
  disabled?: boolean;
}

export function Composer({ value, onChange, onSend, onStop, isStreaming, disabled }: ComposerProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const resize = useCallback(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 120)}px`;
  }, []);

  useEffect(() => {
    resize();
  }, [value, resize]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (value.trim() && !isStreaming && !disabled) {
        onSend();
      }
    }
    if (e.key === "Escape") {
      textareaRef.current?.blur();
    }
  };

  const hasText = value.trim().length > 0;

  return (
    <div className="composer">
      <div className="composer__inner">
        <textarea
          ref={textareaRef}
          className="composer__textarea"
          placeholder={disabled ? "Откройте документ в Word" : "Сообщение..."}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          rows={1}
          disabled={disabled}
        />
        {isStreaming ? (
          <button type="button" className="composer__send composer__send--stop" onClick={onStop} aria-label="Остановить">
            <IconStop size={18} />
          </button>
        ) : (
          <button
            type="button"
            className={`composer__send ${hasText ? "composer__send--ready" : "composer__send--disabled"}`}
            onClick={onSend}
            disabled={!hasText || disabled}
            aria-label="Отправить"
          >
            <IconSend size={18} />
          </button>
        )}
      </div>
    </div>
  );
}
