import { IconClipboard, IconMagnifier, IconLightbulb } from "./Icons";

interface EmptyStateProps {
  onSuggestionClick: (text: string) => void;
  documentTitle?: string;
  isOfficeReady?: boolean;
  userName?: string | null;
}

const suggestions = [
  { icon: <IconClipboard size={18} />, text: "Проверить реквизиты" },
  { icon: <IconMagnifier size={18} />, text: "Найти ошибки" },
  { icon: <IconLightbulb size={18} />, text: "Объяснить пункт" },
];

function getFirstName(name: string | null | undefined): string | null {
  if (!name) return null;
  return name.split(" ")[0] || null;
}

export function EmptyState({ onSuggestionClick, documentTitle, isOfficeReady, userName }: EmptyStateProps) {
  const firstName = getFirstName(userName);

  return (
    <div className="empty-state">
      <h2 className="empty-state__title">
        {firstName ? `${firstName}, чем помочь?` : "Чем могу помочь с документом?"}
      </h2>
      {isOfficeReady && documentTitle && documentTitle !== "Документ" && (
        <p className="empty-state__document-status">{documentTitle}</p>
      )}
      <div className="empty-state__suggestions">
        {suggestions.map((s) => (
          <button
            key={s.text}
            type="button"
            className="suggestion-chip"
            onClick={() => onSuggestionClick(s.text)}
          >
            <span className="suggestion-chip__icon">{s.icon}</span>
            <span className="suggestion-chip__text">{s.text}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
