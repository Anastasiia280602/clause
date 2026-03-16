export function InstallGuide() {
  return (
    <div className="install-guide">
      <div className="install-guide__content">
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

        <a href="#" className="install-guide__cta">Открыть AppSource</a>

        <p className="install-guide__hint">
          Уже установили? Откройте Word и запустите Clause из панели надстроек.
        </p>
      </div>
    </div>
  );
}
