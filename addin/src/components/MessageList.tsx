import { IconCopy, IconCheck } from "./Icons";
import { useCallback, useEffect, useRef, useState } from "react";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import type { ChatMessage } from "../hooks/useChat";
import { ThinkingIndicator } from "./ThinkingIndicator";

interface MessageListProps {
  messages: ChatMessage[];
  isStreaming: boolean;
  hasFirstToken: boolean;
  toolStatus?: { tool: string; status: string } | null;
  onToast: (message: string) => void;
}

export function MessageList({ messages, isStreaming, hasFirstToken, toolStatus, onToast }: MessageListProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const [userScrolledUp, setUserScrolledUp] = useState(false);
  const [showScrollBtn, setShowScrollBtn] = useState(false);

  const checkScroll = useCallback(() => {
    const el = containerRef.current;
    if (!el) return;
    const isUp = el.scrollTop + el.clientHeight < el.scrollHeight - 50;
    setUserScrolledUp(isUp);
    setShowScrollBtn(isUp);
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    el.addEventListener("scroll", checkScroll, { passive: true });
    return () => el.removeEventListener("scroll", checkScroll);
  }, [checkScroll]);

  useEffect(() => {
    if (!userScrolledUp) {
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isStreaming, userScrolledUp]);

  const scrollToBottom = () => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    setUserScrolledUp(false);
    setShowScrollBtn(false);
  };

  return (
    <div className="message-list" ref={containerRef}>
      {messages.map((msg) => (
        <div key={msg.id} className={`message message--${msg.role}`}>
          {msg.role === "assistant" ? (
            <AiMessage
              content={msg.content}
              isStreaming={isStreaming && msg === messages[messages.length - 1]}
              onToast={onToast}
            />
          ) : msg.role === "system" ? (
            <div className="message__system">
              <span className="message__system-rule" />
              <span className="message__system-text">{msg.content}</span>
              <span className="message__system-rule" />
            </div>
          ) : (
            <div className="message__bubble-user">
              <span>{msg.content}</span>
            </div>
          )}
        </div>
      ))}
      {isStreaming && !hasFirstToken && <ThinkingIndicator toolStatus={toolStatus} />}
      <div ref={bottomRef} />
      {showScrollBtn && (
        <button type="button" className="scroll-to-bottom" onClick={scrollToBottom} aria-label="Прокрутить вниз">
          ↓
        </button>
      )}
    </div>
  );
}

function StreamingText({ content }: { content: string }) {
  const words = content.split(/(\s+)/); // keep whitespace as separate tokens
  return (
    <div className="streaming-text" style={{ whiteSpace: "pre-wrap" }}>
      {words.map((word, i) => {
        const isRecent = i >= words.length - 6; // last 3 actual words (word + space pairs)
        return (
          <span
            key={i}
            className={isRecent ? "streaming-word-new" : undefined}
          >
            {word}
          </span>
        );
      })}
    </div>
  );
}

function AiMessage({ content, isStreaming, onToast }: { content: string; isStreaming: boolean; onToast: (msg: string) => void }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(content);
    setCopied(true);
    onToast("Скопировано ✓");
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="message__ai">
      <span className="message__spark">✦</span>
      <div className={`message__ai-content ${isStreaming ? "streaming-cursor" : ""}`}>
        {isStreaming ? (
          <StreamingText content={content} />
        ) : (
          <Markdown remarkPlugins={[remarkGfm]}>{content}</Markdown>
        )}
      </div>
      {!isStreaming && content && (
        <div className="message__actions">
          <button type="button" className={`action-btn ${copied ? "copied" : ""}`} onClick={handleCopy} aria-label="Копировать">
            {copied ? <IconCheck size={16} /> : <IconCopy size={16} />}
          </button>
        </div>
      )}
    </div>
  );
}
