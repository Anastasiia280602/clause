import type { MouseEvent } from "react";
import type { ChatSession } from "../hooks/useChat";

interface ChatTabsProps {
  sessions: ChatSession[];
  activeSessionId: string | null;
  onSelect: (id: string) => void;
  onClose: (id: string) => void;
  onNew: () => void;
}

export function ChatTabs({ sessions, activeSessionId, onSelect, onClose, onNew }: ChatTabsProps) {
  const handleClose = (e: MouseEvent, session: ChatSession) => {
    e.stopPropagation();
    if (!window.confirm("Удалить этот чат?")) return;
    onClose(session.id);
  };

  return (
    <div className="chat-tabs">
      <div className="chat-tabs__list">
        {sessions.map((session) => {
          const title = session.preview || session.documentTitle || "Новый чат";
          const truncated = title.length > 20 ? `${title.slice(0, 20)}…` : title;
          return (
            <button
              key={session.id}
              type="button"
              className={`chat-tabs__tab ${session.id === activeSessionId ? "chat-tabs__tab--active" : ""}`}
              onClick={() => onSelect(session.id)}
            >
              <span className="chat-tabs__tab-title">{truncated}</span>
              <span
                className="chat-tabs__tab-close"
                onClick={(e) => handleClose(e, session)}
                role="button"
                tabIndex={-1}
              >
                ×
              </span>
            </button>
          );
        })}
      </div>
      <button
        type="button"
        className={`chat-tabs__new ${!activeSessionId ? "chat-tabs__new--active" : ""}`}
        onClick={onNew}
      >
        +
      </button>
    </div>
  );
}
