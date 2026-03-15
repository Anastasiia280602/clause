interface EmptyStateProps {
  onSuggestionClick: (text: string) => void;
}

const suggestions = [
  { icon: "📋", text: "Проверить реквизиты" },
  { icon: "🔍", text: "Найти ошибки" },
  { icon: "💡", text: "Объяснить пункт" },
];

export function EmptyState({ onSuggestionClick }: EmptyStateProps) {
  return (
    <div className="empty-state">
      <span className="empty-state__spark spark-idle">✦</span>
      <h2 className="empty-state__title">Чем могу помочь с документом?</h2>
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
