import type { MouseEvent } from "react";

export interface ChatTab {
  id: string;
  title: string;
  hasMessages: boolean;
}

interface ChatTabsProps {
  tabs: ChatTab[];
  activeTabId: string;
  onSelect: (id: string) => void;
  onClose: (id: string) => void;
  onNew: () => void;
}

export function ChatTabs({ tabs, activeTabId, onSelect, onClose, onNew }: ChatTabsProps) {
  const handleClose = (e: MouseEvent, tab: ChatTab) => {
    e.stopPropagation();
    if (tab.hasMessages && !window.confirm("Закрыть чат? История будет потеряна.")) {
      return;
    }
    onClose(tab.id);
  };

  return (
    <div className="chat-tabs">
      <div className="chat-tabs__list">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            className={`chat-tabs__tab ${tab.id === activeTabId ? "chat-tabs__tab--active" : ""}`}
            onClick={() => onSelect(tab.id)}
          >
            <span className="chat-tabs__tab-title">
              {tab.title.length > 25 ? `${tab.title.slice(0, 25)}…` : tab.title}
            </span>
            {tabs.length > 1 && (
              <span
                className="chat-tabs__tab-close"
                onClick={(e) => handleClose(e, tab)}
                role="button"
                tabIndex={-1}
              >
                ×
              </span>
            )}
          </button>
        ))}
      </div>
      <button type="button" className="chat-tabs__new" onClick={onNew}>
        +
      </button>
    </div>
  );
}
