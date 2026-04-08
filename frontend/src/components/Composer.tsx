import { IconMic, IconSend, IconStop } from "./Icons";
import { useCallback, useEffect, useRef, useState } from "react";
import { API_BASE } from "../config";

type VoiceState = "idle" | "recording" | "transcribing";

interface ComposerProps {
  value: string;
  onChange: (value: string) => void;
  onSend: () => void;
  onSendDirect?: (text: string) => void;
  onStop: () => void;
  isStreaming: boolean;
  disabled?: boolean;
}

export function Composer({ value, onChange, onSend, onSendDirect, onStop, isStreaming, disabled }: ComposerProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const [voiceState, setVoiceState] = useState<VoiceState>("idle");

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

  const transcribe = useCallback(async (blob: Blob) => {
    setVoiceState("transcribing");
    try {
      const form = new FormData();
      form.append("audio", blob, "recording.webm");

      const headers: Record<string, string> = {};
      const token = localStorage.getItem("bearer_token");
      if (token) headers["Authorization"] = `Bearer ${token}`;

      const res = await fetch(`${API_BASE}/api/voice/transcribe`, {
        method: "POST",
        body: form,
        credentials: "include",
        headers,
      });

      if (!res.ok) throw new Error("Transcription failed");

      const data = (await res.json()) as { text: string };
      if (data.text) {
        if (onSendDirect) {
          onSendDirect(data.text);
        } else {
          onChange(data.text);
        }
      }
    } catch (err) {
      console.error("Voice transcription error:", err);
    } finally {
      setVoiceState("idle");
    }
  }, [onChange, onSendDirect]);

  const toggleRecording = useCallback(async () => {
    if (voiceState === "recording") {
      mediaRecorderRef.current?.stop();
      return;
    }

    if (voiceState === "transcribing") return;

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      chunksRef.current = [];

      const recorder = new MediaRecorder(stream, {
        mimeType: MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
          ? "audio/webm;codecs=opus"
          : "audio/webm",
      });

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      recorder.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunksRef.current, { type: "audio/webm" });
        if (blob.size > 0) {
          transcribe(blob);
        } else {
          setVoiceState("idle");
        }
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setVoiceState("recording");
    } catch (err) {
      console.error("Microphone access error:", err);
      setVoiceState("idle");
    }
  }, [voiceState, transcribe]);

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
        <button
          type="button"
          className={`composer__voice ${voiceState !== "idle" ? `composer__voice--${voiceState}` : ""}`}
          onClick={toggleRecording}
          disabled={disabled || isStreaming}
          aria-label={voiceState === "recording" ? "Остановить запись" : "Голосовой ввод"}
        >
          <IconMic size={18} />
        </button>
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
