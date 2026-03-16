export function InstallPage() {
  const steps = [
    "Откройте Microsoft Word",
    "Перейдите в Вставка \u2192 Надстройки",
    "Найдите \u00ABClause\u00BB и нажмите \u00ABДобавить\u00BB",
  ];

  return (
    <div className="page">
      <div className="install-page">
        <h1 className="install-page__heading">Установите Clause в Word</h1>
        <p className="install-page__subtitle">
          Анализируйте документы прямо в Word — без копирования и переключений
        </p>

        <div className="install-page__steps">
          {steps.map((text, i) => (
            <div key={i} className="install-page__step">
              <span className="install-page__step-num">{i + 1}</span>
              <span className="install-page__step-text">{text}</span>
            </div>
          ))}
        </div>

        <a
          href="https://appsource.microsoft.com"
          target="_blank"
          rel="noopener noreferrer"
          className="install-page__cta"
        >
          Открыть AppSource
        </a>

        <div className="install-page__info">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="16" x2="12" y2="12" />
            <line x1="12" y1="8" x2="12.01" y2="8" />
          </svg>
          <span>
            Чат с AI работает и в браузере. Но из Word вы сможете анализировать документы напрямую.
          </span>
        </div>
      </div>
    </div>
  );
}
