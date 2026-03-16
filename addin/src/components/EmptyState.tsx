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

  // Show install guide when not in Office context
  if (!isOfficeReady) {
    return (
      <div className="install-guide">
        <h1 className="install-guide__title">Добро пожаловать в Clause</h1>
        <p className="install-guide__subtitle">
          Чтобы начать работу, установите Clause в Microsoft Word
        </p>

        <div className="install-guide__steps">
          <div className="install-guide__step">
            <span className="install-guide__step-num">1</span>
            <span>Откройте Microsoft Word</span>
          </div>
          <div className="install-guide__step">
            <span className="install-guide__step-num">2</span>
            <span>Перейдите в Вставка &rarr; Надстройки &rarr; Мои надстройки</span>
          </div>
          <div className="install-guide__step">
            <span className="install-guide__step-num">3</span>
            <span>Найдите &laquo;Clause&raquo; и нажмите &laquo;Добавить&raquo;</span>
          </div>
        </div>

        <a
          href="https://appsource.microsoft.com"
          target="_blank"
          rel="noopener noreferrer"
          className="install-guide__cta"
        >
          Открыть AppSource
        </a>

        <p className="install-guide__already">
          Уже установили? Откройте Word и запустите Clause из панели надстроек.
        </p>
      </div>
    );
  }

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
