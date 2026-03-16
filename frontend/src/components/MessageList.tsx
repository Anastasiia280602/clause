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

  const scrollingToBottomRef = useRef(false);

  const checkScroll = useCallback(() => {
    if (scrollingToBottomRef.current) return;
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
      scrollingToBottomRef.current = true;
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
      setTimeout(() => { scrollingToBottomRef.current = false; }, 600);
    }
  }, [messages, isStreaming, userScrolledUp]);

  const scrollToBottom = () => {
    scrollingToBottomRef.current = true;
    setUserScrolledUp(false);
    setShowScrollBtn(false);
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    setTimeout(() => { scrollingToBottomRef.current = false; }, 600);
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

function cleanAiContent(text: string): string {
  return text
    .replace(/```(?:tool_call|json)?\s*suggest_next_questions[\s\S]*?```/g, "")
    .replace(/suggest_next_questions\(\{[\s\S]*?\}\)/g, "")
    .replace(/to=suggest_next_questions[^\n]*/g, "")
    .replace(/\{"questions":\s*\[[\s\S]*?\]\}/g, "")
    .replace(/json_object\s*\{"questions"[\s\S]*?\}/g, "")
    .replace(/天天中彩票的/g, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function AiMessage({ content, isStreaming, onToast }: { content: string; isStreaming: boolean; onToast: (msg: string) => void }) {
  const [copied, setCopied] = useState(false);
  const displayContent = cleanAiContent(content);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(displayContent);
    setCopied(true);
    onToast("Скопировано ✓");
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="message__ai">
      <div className={`message__ai-content ${isStreaming ? "streaming-cursor" : ""}`}>
        <Markdown remarkPlugins={[remarkGfm]}>{displayContent}</Markdown>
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
