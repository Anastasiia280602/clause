function WordDocIcon() {
  return (
    <svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Page */}
      <path
        d="M30 18c0.5-0.3 0.2 0 0 0h42l20 22v62c0 2-1.5 3.5-3.5 3.5h-58c-2 0-3.5-1.5-3.5-3.5V21.5c0-2 1.5-3.5 3-3.5z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Fold */}
      <path
        d="M72 18v18c0 2 1.5 3.8 3.5 4h16.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* W letter */}
      <text
        x="60"
        y="78"
        fontFamily="Georgia, serif"
        fontSize="36"
        fontWeight="bold"
        fill="#2B579A"
        opacity="0.75"
        textAnchor="middle"
      >
        W
      </text>
    </svg>
  );
}

function PuzzleIcon() {
  return (
    <svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Main puzzle piece */}
      <path
        d="M35 40h14c1-6 5-10 11-10s10 4 11 10h14c2 0 3.5 1.5 3.5 3.5v14c6 1 10 5 10 11s-4 10-10 11v14c0 2-1.5 3.5-3.5 3.5h-14c-1 6-5 10-11 10s-10-4-11-10H35c-2 0-3.5-1.5-3.5-3.5v-14c-6-1-10-5-10-11s4-10 10-11V43.5c0-2 1.5-3.5 3.5-3.5z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ChatIcon() {
  return (
    <svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Back bubble */}
      <rect
        x="38"
        y="24"
        width="58"
        height="40"
        rx="10"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M82 64l8 12-16-4"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Lines in back bubble */}
      <path d="M50 40h34" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" opacity="0.3" />
      <path d="M50 50h24" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" opacity="0.3" />
      {/* Front bubble */}
      <rect
        x="24"
        y="52"
        width="58"
        height="40"
        rx="10"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M38 92l-8 12 16-4"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Lines in front bubble */}
      <path d="M36 68h34" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" opacity="0.3" />
      <path d="M36 78h24" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" opacity="0.3" />
    </svg>
  );
}

const steps = [
  {
    number: 1,
    title: "Откройте Word",
    description: "Откройте любой договор в Microsoft Word на компьютере",
    icon: WordDocIcon,
  },
  {
    number: 2,
    title: "Добавьте Clause",
    description: "Перейдите во Вставка \u2192 Надстройки \u2192 найдите Clause",
    icon: PuzzleIcon,
  },
  {
    number: 3,
    title: "Задайте вопрос",
    description: "Clause проанализирует документ и ответит прямо в Word",
    icon: ChatIcon,
  },
] as const;

export function InstallPage() {
  return (
    <div className="page">
      <div className="install-page">
        <h1 className="install-page__heading">Как начать работу с Clause</h1>

        <div className="install-page__steps">
          {steps.map((step, i) => (
            <div className="install-page__step" key={step.number}>
              <div className="install-page__step-number">{step.number}</div>
              <div className="install-page__step-icon">
                <step.icon />
              </div>
              <h3 className="install-page__step-title">{step.title}</h3>
              <p className="install-page__step-desc">{step.description}</p>
              {i < steps.length - 1 && <div className="install-page__step-connector" />}
            </div>
          ))}
        </div>

        <a
          href="https://appsource.microsoft.com"
          target="_blank"
          rel="noopener noreferrer"
          className="install-page__cta"
        >
          Открыть в AppSource
        </a>

        <div className="install-page__info">
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="16" x2="12" y2="12" />
            <line x1="12" y1="8" x2="12.01" y2="8" />
          </svg>
          <span>Чат работает и в браузере — без установки Word</span>
        </div>
      </div>
    </div>
  );
}
