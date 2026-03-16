import { useState, useRef, useEffect, type MouseEvent } from "react";
import type { ChatSession } from "../hooks/useChat";

interface ChatTabsProps {
  openTabs: string[]; // session IDs of open tabs
  allSessions: ChatSession[];
  activeSessionId: string | null;
  onSelect: (id: string) => void;
  onClose: (id: string) => void;
  onNew: () => void;
  onDelete: (id: string) => void;
}

function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const days = Math.floor(diff / 86400000);
  const time = date.toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" });
  if (days === 0) return `сегодня, ${time}`;
  if (days === 1) return `вчера, ${time}`;
  if (days < 7) return `${days}д назад, ${time}`;
  return date.toLocaleDateString("ru-RU", { day: "numeric", month: "short" }) + `, ${time}`;
}

export function ChatTabs({
  openTabs,
  allSessions,
  activeSessionId,
  onSelect,
  onClose,
  onNew,
  onDelete,
}: ChatTabsProps) {
  const [showHistory, setShowHistory] = useState(false);
  const historyRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    if (!showHistory) return;
    const handler = (e: Event) => {
      if (historyRef.current && !historyRef.current.contains(e.target as Node)) {
        setShowHistory(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [showHistory]);

  const openSessions = allSessions.filter((s) => openTabs.includes(s.id));
  const closedSessions = allSessions
    .filter((s) => !openTabs.includes(s.id))
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());

  const handleCloseTab = (e: MouseEvent, id: string) => {
    e.stopPropagation();
    onClose(id);
  };

  const handleDeleteSession = (e: MouseEvent, id: string) => {
    e.stopPropagation();
    if (!window.confirm("Удалить чат навсегда?")) return;
    onDelete(id);
    // If deleted session was in dropdown, just close dropdown
  };

  const handleOpenFromHistory = (id: string) => {
    setShowHistory(false);
    onSelect(id);
  };

  const getTabTitle = (session: ChatSession) => {
    const title = session.preview || session.documentTitle || "Новый чат";
    return title.length > 18 ? `${title.slice(0, 18)}…` : title;
  };

  return (
    <div className="chat-tabs">
      <div className="chat-tabs__list">
        {openSessions.map((session) => (
          <button
            key={session.id}
            type="button"
            className={`chat-tabs__tab ${session.id === activeSessionId ? "chat-tabs__tab--active" : ""}`}
            onClick={() => onSelect(session.id)}
          >
            <span className="chat-tabs__tab-title">✦ {getTabTitle(session)}</span>
            <span
              className="chat-tabs__tab-close"
              onClick={(e) => handleCloseTab(e, session.id)}
              role="button"
              tabIndex={-1}
            >
              ×
            </span>
          </button>
        ))}
        <button
          type="button"
          className={`chat-tabs__tab chat-tabs__tab-new ${!activeSessionId ? "chat-tabs__tab--active" : ""}`}
          onClick={onNew}
          title="Новый чат"
        >
          +
        </button>
      </div>

      <div className="chat-tabs__history-wrapper" ref={historyRef}>
        <button
          type="button"
          className="chat-tabs__history-btn"
          onClick={() => setShowHistory(!showHistory)}
          title="История чатов"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" />
            <polyline points="12 6 12 12 16 14" />
          </svg>
        </button>
        {showHistory && (
          <div className="chat-tabs__dropdown">
            {closedSessions.length === 0 && allSessions.length === 0 ? (
              <div className="chat-tabs__dropdown-empty">Нет сохранённых чатов</div>
            ) : closedSessions.length === 0 ? (
              <div className="chat-tabs__dropdown-empty">Все чаты открыты</div>
            ) : (
              closedSessions.map((session) => (
                <div
                  key={session.id}
                  className="chat-tabs__dropdown-item"
                  onClick={() => handleOpenFromHistory(session.id)}
                >
                  <div className="chat-tabs__dropdown-item-content">
                    <span className="chat-tabs__dropdown-item-title">
                      {(session.preview || session.documentTitle || "Чат").slice(0, 30)}
                    </span>
                    <span className="chat-tabs__dropdown-item-date">
                      {formatDate(session.updatedAt)}
                    </span>
                  </div>
                  <span
                    className="chat-tabs__dropdown-item-delete"
                    onClick={(e) => handleDeleteSession(e, session.id)}
                    role="button"
                    tabIndex={-1}
                    title="Удалить навсегда"
                  >
                    ×
                  </span>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
